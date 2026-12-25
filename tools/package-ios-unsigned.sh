#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

node tools/build.mjs
mkdir -p build
stage=$(mktemp -d "$PWD/build/ios-unsigned.XXXXXX")
trap 'rm -rf "$stage"' EXIT

xcodebuild -project iOS/Glow.xcodeproj -scheme Glow -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath "$stage/derived" \
  ARCHS=arm64 ONLY_ACTIVE_ARCH=NO CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  OTHER_LDFLAGS='$(inherited) -Wl,-no_adhoc_codesign' build

mkdir "$stage/Payload"
ditto "$stage/derived/Build/Products/Release-iphoneos/Glow.app" "$stage/Payload/Glow.app"
ditto -c -k --norsrc --keepParent "$stage/Payload" "$stage/Glow.ipa"
ditto -x -k "$stage/Glow.ipa" "$stage/verification"
app="$stage/verification/Payload/Glow.app"
extension="$app/PlugIns/GlowExtension.appex"

verify_bundle() {
  local bundle="$1" architectures platform executable load_commands
  executable=$(plutil -extract CFBundleExecutable raw "$bundle/Info.plist")
  architectures=$(lipo -archs "$bundle/$executable")
  platform=$(xcrun vtool -show-build "$bundle/$executable")
  load_commands=$(otool -l "$bundle/$executable")
  [[ "$architectures" == arm64 ]]
  grep -Eq 'platform[[:space:]]+IOS[[:space:]]*$' <<< "$platform"
  [[ "$load_commands" != *LC_CODE_SIGNATURE* ]]
  test ! -e "$bundle/embedded.mobileprovision"
  test ! -d "$bundle/_CodeSignature"
}

verify_bundle "$app"
verify_bundle "$extension"
test "$(plutil -extract NSExtension.NSExtensionPointIdentifier raw "$extension/Info.plist")" = com.apple.Safari.web-extension
app_id=$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")
extension_id=$(plutil -extract CFBundleIdentifier raw "$extension/Info.plist")
[[ "$extension_id" == "$app_id".* ]]
version=$(node --input-type=module -e 'import { version } from "./tools/glow-bundle.mjs"; console.log(version)')
test "$(plutil -extract CFBundleShortVersionString raw "$app/Info.plist")" = "$version"
test "$(plutil -extract CFBundleShortVersionString raw "$extension/Info.plist")" = "$version"
cmp build/safari/glow.js "$extension/glow.js"
cmp build/safari/manifest.json "$extension/manifest.json"

mv "$stage/Glow.ipa" build/Glow.ipa
(cd build && shasum -a 256 Glow.ipa > Glow.ipa.sha256 && shasum -a 256 -c Glow.ipa.sha256)
