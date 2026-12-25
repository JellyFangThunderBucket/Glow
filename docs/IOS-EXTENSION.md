# Native Safari Web Extension and IPA

Glow has a SwiftUI containing app and a genuine embedded `GlowExtension.appex` using the `com.apple.Safari.web-extension` extension point. Safari runs the extension in permitted tabs. The Swift app provides setup instructions. The extension now uses the same dashboard and page adapter as the standalone build.

| Target | Command | Output |
| --- | --- | --- |
| Standalone | `node userscript/build.mjs` | `Glow.user.js` |
| Web Extension resources | `node tools/build.mjs` | `build/safari/` with Manifest V3, page bundle, popup, icons, and attribution |
| Native simulator | Run the [macOS CI workflow](../.github/workflows/ios-extension.yml), or build the Glow scheme for the simulator after generating resources | Simulator app ZIP containing the verified `.appex` resource layout |
| Unsigned iPhone IPA for a signing service | Run the [device workflow](../.github/workflows/ios-ipa.yml) | `Glow.ipa` and SHA-256. Tagged builds publish to [Releases](https://github.com/JellyFangThunderBucket/Glow/releases). |
| Signed native device IPA | `bash tools/package-ios.sh ExportOptions.plist TEAM_ID` on macOS with compatible Xcode and signing configured | Signed IPA and SHA-256 checksum under `build/` |

The manifest requests MAIN-world document-start injection on permitted HTTP(S) pages. The popup uses the scripting API to activate the existing instance or re-inject after site approval. The shared page code has no extension API access. The current manifest has no background worker. If a future privileged feature introduces one, validate tab, frame, origin, and action in an isolated controller and plan for MV3 service worker suspension.

Native messaging and App Groups currently have no consumer. The extension handler completes unsupported requests. Using App Groups would require an explicit shared-storage design and matching entitlements and profiles for both targets.

## Install with a signing service

Download `Glow.ipa` from [GitHub Releases](https://github.com/JellyFangThunderBucket/Glow/releases). GitHub’s macOS runner builds the arm64 device app and embedded Safari extension, so you can download the package without owning a Mac. Upload it to a signing service that supports nested Safari app extensions. The service needs to preserve and sign both `Glow.app` and `GlowExtension.appex` with compatible profiles. Verify that Glow appears under **Settings → Apps → Safari → Extensions** after installation. Signulous compatibility for Glow still needs a device check.

## Local signing and physical-device checks

1. Use Xcode with an SDK and device support compatible with the target iPhone. Generate resources and build the shared Glow scheme.
2. Select the same Apple team for both targets. If changing bundle identifiers, keep the extension’s under the containing app’s ID. Provision both products. For registered-device distribution, use profiles covering the destination device.
3. Export using an Xcode export options plist for the authorized distribution method. With manual signing, include a profile mapping for both bundle IDs. The packaging script validates the archive and exported signatures, the embedded extension, and the bundled JavaScript. Resource generation is deterministic; Xcode signing and archive metadata may vary.
4. For a re-signing service such as Signulous, verify that it preserves and separately re-signs the embedded Safari app extension using compatible identifiers and profiles. Support has not been verified with Signulous. Signing only the outer app can leave the extension unavailable.
5. On iPhone, enable Glow under **Settings → Apps → Safari → Extensions** and grant site access. Verify popup activation and injection timing, safe areas and landscape scrolling, keyboard and splitters, clipboard/download actions, and that the final device IPA still registers the extension in Safari.

The simulator job requires no signing secrets. For 4.6.0, macOS CI compiled the app, verified its embedded extension and exact generated JavaScript, and uploaded the [simulator artifact](https://github.com/JellyFangThunderBucket/Glow/actions/runs/51853954363/artifacts/17875466535). A device IPA requires a signing identity, development team, profiles, and an applicable export method. Linux can validate the generated web resources and script syntax; it cannot build or sign the Xcode project.

## Browser and protocol matrix

| Environment | Workspace | Capture boundary |
| --- | --- | --- |
| Chromium standalone | Automated browser regressions | Page APIs and browser-exposed timing. Full CDP requires a separate authorized debugging session. |
| Chromium Manifest V3 | Generated extension JavaScript passed the landscape fixture. Managed Chromium policy blocked unpacked loading. | Same page API scope when MAIN-world injection is permitted. |
| Playwright WebKit | Automated browser regressions | Engine-level compatibility check. Safari permission UI and iPhone keyboard are outside this Linux test. |
| iOS/macOS Safari | Physical Safari and native installation verification pending | Userscript manager and Safari permissions, page world, CORS, and browser API support govern visibility. |
| Firefox userscript managers | Compatibility depends on obtaining page-world injection. Unverified in this release. | Firefox RDP requires a separate authorized debugging connection. |
| WebKit Inspector Protocol | No remote adapter is connected | Only legitimately accessible inspector endpoints can provide browser-level instrumentation. |

CDP, RDP, and WebKit Inspector use different target and session models and require different permissions. Glow’s transport contract and capability reporting provide the local integration boundary. Remote protocol adapters and a privileged page-to-native bridge are outside this build.
