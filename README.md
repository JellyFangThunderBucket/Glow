# Glow for Safari

**[The Internet Is Fine — try the Glow playground](https://jellyfangthunderbucket.github.io/Glow/playground/)** · [Playground source](playground/)

Unicorns, classified lasagna, suspicious socks, and intentional JavaScript disasters. Inspect everything.

Glow brings Francesco De Stefano’s MobiDevTools panels to Safari on iPhone. It includes Console, Elements, Sources, Network, Application, Performance, Device, Guide, Pharos, and the React, Vue, Angular, and State inspectors.

<a id="install-the-453-userscript-on-iphone"></a>

## Install the userscript on iPhone

1. Install [Userscripts from the App Store](https://apps.apple.com/app/userscripts/id1463298887), open it to set up its scripts folder, and enable it under **Settings → Apps → Safari → Extensions**.
2. In Safari, open the [standalone Glow.user.js](https://raw.githubusercontent.com/JellyFangThunderBucket/Glow/main/Glow.user.js). Tap **Userscripts** in Safari’s page menu and select the install prompt. If the prompt is absent, save the file as `Glow.user.js` in your Userscripts folder in Files.
3. Visit the site you want to inspect, allow Userscripts access, and reload. Tap the plain floating button to open Glow. Drag it to move it. If you already have Glow, replace the previous file.

The userscript contains its own code and styles. Installation uses the Userscripts Safari extension and requires no Glow app, Mac, build, certificate, or profile.

Install the optional [Glow Changes companion userscript](https://raw.githubusercontent.com/JellyFangThunderBucket/Glow/main/companions/Glow-Changes.user.js) to add a CSS override editor and a before-and-after log for inline style and class changes. [Companion guide](companions/README.md)

Open **Panels (⋮) → Theme** to switch between **Glow Dark**, **Dracula**, and **Chrome DevTools Light**. Glow remembers the choice when you reload the site in the same Safari tab.

Tap the **square beside minimize** to fill Safari’s visible page area. Tap the overlapping squares to restore your docked height. In **Sources → Snippets**, tap the code to edit it above the keyboard.

Network capture starts when the userscript runs. Minimize and close leave Network capture running in memory. Open Glow before reloading to capture early Console messages and stores that connect during startup. With a keyboard, use **Option/Alt + Shift + G** to open the same menu.

In landscape, tap **◫** to dock Glow on the left, right, or bottom and show up to three live inspectors. Drag the dividers to resize them. Apply a preset or save your own arrangement.

- [4.6.1 Companion and page-plugin compatibility](companions/README.md)
- [4.6.0 Landscape workspace, architecture, and limitations](docs/LANDSCAPE-WORKSPACE.md)
- [Safari Web Extension and IPA packaging](docs/IOS-EXTENSION.md)
- [4.5.10 Network capture upgrade and platform limits](docs/NETWORK-CAPTURE.md)
- [4.5.9 two-finger menu and direct inspection](docs/Glow-4.5.9-Release-Notes.md)
- [4.5.8 saved snippets](docs/Glow-4.5.8-Release-Notes.md)
- [4.5.7 control audit, fixes, and verification](docs/Glow-4.5.7-Release-Notes.md)
- [4.5.6 maximize, snippet editing, and test results](docs/Glow-4.5.6-Release-Notes.md)
- [4.5.5 themes and test results](docs/Glow-4.5.5-Release-Notes.md)
- [4.5.4 resize update and test results](docs/Glow-4.5.4-Release-Notes.md)
- [4.5.3 changelog, test results, and Safari limits](docs/Glow-4.5.3-Release-Notes.md)
- [Feature inventory](docs/FEATURE-INVENTORY.md)
- [Userscript source and development checks](userscript/README.md)

## Native Safari Web Extension

The [SwiftUI app and embedded Safari Web Extension](iOS/) use the same workspace and runtime as the userscript. See the [native build, compatibility, and signing report](docs/IOS-EXTENSION.md). The [original 4.5.2 Xcode project ZIP](downloads/Glow-for-iPhone-4.5.2.zip) remains available with its own generated resources.

1. Open `iOS/Glow.xcodeproj` in an Xcode version that supports your iPhone’s installed iOS version. Run `node tools/build.mjs` from the repository root first.
2. In **Signing & Capabilities**, select your Apple development team for **Glow** and **GlowExtension**. If Xcode reports that a bundle identifier is unavailable, change both, keeping the extension identifier under the app’s identifier.
3. Select the **Glow** scheme and your connected iPhone, then run. Follow any device pairing and Developer Mode prompts from Xcode.
4. On the iPhone, go to **Settings → Apps → Safari → Extensions → Glow** and enable it. On a website, open Safari’s page menu, choose **Glow**, then **Open or hide DevTools**. Grant site access when Safari asks.

### Original Safari panels and controls

| Panel | Features brought over |
| --- | --- |
| Elements | DOM tree, picker, breadcrumbs, HTML editing, matched and computed CSS, cascade trace, grid and flex overlays, event listeners |
| Console | Page logs and errors, expandable objects, tables, groups, history within the document, autocomplete, command-line helpers, top-level await, offline error explanations |
| Sources | Source tree, syntax highlighting, Pretty-print, find, go to line, snippets, workspace import, ZIP export, watches, logpoints, CSP violations |
| Network | Resource Timing, Fetch, XHR, WebSocket frames, EventSource messages, beacons, form intent, and accessible frames, headers and payloads exposed to page code, text response and JSON preview, filters, Copy as cURL or fetch, HAR |
| Performance | FPS, navigation and resource timing, Web Vitals supported by WebKit |
| Application | Web Storage, JavaScript-visible cookies, IndexedDB, Cache Storage, manifest, service workers, subject to WebKit API availability |
| Device and Guide | Browser and viewport details, interactive tour, touch and resizing controls, panel show/hide/reorder |
| Pharos | Performance, Accessibility, Best Practices, SEO, Reload & analyze, score comparison and reports |
| React / Preact, Vue, Angular | Original conditional framework tabs, component trees, selection, props and state, and editing where the framework exposes it |
| State | The Redux DevTools protocol, actions and diffs, dispatch, time travel where the store supports it, and JSON export |
| Plugins | Bundled plugin API and the original `window.MobiDevTools.registerPanel()` interface for page plugins |

### Platform behavior in the original port

- **Network:** Glow sees page-accessible data in the top-level document and same-origin frames it can attach to. Safari controls which cross-origin headers, bodies, and timing fields are exposed. Firefox’s raw request stream, HttpOnly cookies, remote IPs, and tracker classification are unavailable. Static resources and requests that precede interception may have timing only. Text previews have a 128 KiB per-body limit and a configurable 1, 2, or 4 MiB response cache. See the [network capture notes](docs/NETWORK-CAPTURE.md).
- **Console:** Code runs with the page’s JavaScript permissions. If Content Security Policy disables evaluation, logs and inspection remain available. JavaScript stepping is available through Safari Web Inspector on a Mac.
- **Error explanations:** The offline explanation library is included. Firefox’s on-device model API and its setup screen are unavailable in Safari.
- **Storage:** Glow runs alongside the inspected website so its framework inspectors can access live objects. The current tab retains same-origin panel preferences. Console command history and watch expressions stay in the current document. Snippets save automatically in localStorage for the exact website origin and are readable by that site’s scripts. Clearing the site’s data in Safari can remove them. If you enable Preserve, text from page logs or limited request metadata goes into the site’s sessionStorage for that tab. Preserve is off by default. No telemetry or external model service is used.
- **File access and measurements:** Workspace import is read-only and uses the iOS file picker. Safari controls downloads and Web Vitals availability.

The bundled extension resources live under `build/safari`. Use `node tools/build.mjs` to regenerate them after source edits, and `node tools/demo.mjs` to try the panel on the local fixture. [Upstream plugin API reference](PLUGINS.md) describes the original implementation. Glow’s plugin storage is scoped to the current document.

[MobiDevTools MIT license](LICENSE.txt)
