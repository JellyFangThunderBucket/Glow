# Glow for Safari

Glow ports Francesco De Stefano’s MobiDevTools 4.5.2 to Safari on iPhone. It reuses the MIT-licensed panel, layout, icons, console, storage editor, source viewer, audits, and framework inspectors. The requested target is iPhone 17 Pro Max running iOS 27.2.1. The web code was exercised with an iPhone-sized Chromium viewport. Building and signing the iOS app still requires Xcode, and this project has yet to be tested on the target device.

## Install on iPhone

1. Open `iOS/Glow.xcodeproj` in an Xcode version that supports your iPhone’s installed iOS version. If you cloned the source, run `node tools/build.mjs` from the repository root first. The full project download already includes the generated Safari resources.
2. In **Signing & Capabilities**, select your Apple development team for **Glow** and **GlowExtension**. If Xcode reports that a bundle identifier is unavailable, change both, keeping the extension identifier under the app’s identifier.
3. Select the **Glow** scheme and your connected iPhone, then run. Follow any device pairing and Developer Mode prompts from Xcode.
4. On the iPhone, go to **Settings → Apps → Safari → Extensions → Glow** and enable it. On a website, open Safari’s page menu, choose **Glow**, then **Open or hide DevTools**. Grant site access when Safari asks.

Reload the page once after opening Glow to capture page startup and stores that connect early. Minimize keeps the floating button. Close removes the floating button and stops capture until Glow is reopened.

## Panels and controls

| Panel | Features brought over |
| --- | --- |
| Elements | DOM tree, picker, breadcrumbs, HTML editing, matched and computed CSS, cascade trace, grid and flex overlays, event listeners |
| Console | Page logs and errors, expandable objects, tables, groups, history within the document, autocomplete, command-line helpers, top-level await, offline error explanations |
| Sources | Source tree, syntax highlighting, Pretty-print, find, go to line, snippets, workspace import, ZIP export, watches, logpoints, CSP violations |
| Network | Resource Timing, page Fetch and XHR, WebSocket entries, headers and payloads exposed to page code, text response and JSON preview, filters, Copy as cURL or fetch, HAR |
| Performance | FPS, navigation and resource timing, Web Vitals supported by WebKit |
| Application | Web Storage, JavaScript-visible cookies, IndexedDB, Cache Storage, manifest, service workers, subject to WebKit API availability |
| Device and Guide | Browser and viewport details, interactive tour, touch and resizing controls, panel show/hide/reorder |
| Pharos | Performance, Accessibility, Best Practices, SEO, Reload & analyze, score comparison and reports |
| React / Preact, Vue, Angular | Original conditional framework tabs, component trees, selection, props and state, and editing where the framework exposes it |
| State | The Redux DevTools protocol, actions and diffs, dispatch, time travel where the store supports it, and JSON export |
| Plugins | Bundled plugin API and the original `window.MobiDevTools.registerPanel()` interface for page plugins |

## Safari differences

- **Network:** Glow sees data available to the top-level page. Safari controls which cross-origin headers, bodies, and timing fields are exposed. Firefox’s raw request stream, HttpOnly cookies, remote IPs, and tracker classification are unavailable. Static resources and pre-activation requests may have timing only. Text Fetch and XHR response capture has a 128 KB limit and a bounded in-memory cache.
- **Console:** Code runs with the page’s JavaScript permissions. If Content Security Policy disables evaluation, logs and inspection remain available. JavaScript stepping is available through Safari Web Inspector on a Mac.
- **Error explanations:** The offline explanation library is included. Firefox’s on-device model API and its setup screen are unavailable in Safari.
- **Storage:** Glow runs alongside the inspected website so its framework inspectors can access live objects. The current tab retains same-origin panel preferences. Console command history, watch expressions and snippets are kept in the current document. If you enable Preserve, text from page logs or limited request metadata is saved in the site’s sessionStorage for that tab and is readable by the site. Preserve is off by default. No telemetry or external model service is used.
- **File access and measurements:** Workspace import is read-only and uses the iOS file picker. Safari controls downloads and Web Vitals availability.

The bundled extension resources live under `build/safari`. Use `node tools/build.mjs` to regenerate them after source edits, and `node tools/demo.mjs` to try the panel on the local fixture. [Upstream plugin API reference](PLUGINS.md) describes the original implementation. Glow’s plugin storage is scoped to the current document.

[MobiDevTools MIT license](LICENSE.txt)
