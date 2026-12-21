# Glow 4.5.3 for Safari Userscripts

Replace the previous `Glow.user.js` in Userscripts. Grant Userscripts access to the site you want to inspect, reload, and tap the floating **</>** button. The script contains the application, styles, icons, and license. It needs no build step, native Glow app, or external script dependency.

The existing Xcode project and ZIP were preserved.

## Changelog

- **Interaction.** Unified the touch path for Elements, Sources, and storage long-press actions. The element picker handles a tap once and lets a scroll gesture pass without picking. Improved resize cancellation, double-tap detection, tab ordering, tab-sheet scrolling, focus indicators, reduced-motion handling, and keyboard and viewport bounds.
- **Capture.** Fetch and XHR records merge with matching Resource Timing entries. Pending requests are rechecked when they complete, and unrelated activity leaves the open detail view in place. Wire headers, missing sizes, and opaque responses have explicit unavailable states. Resource previews read again only after you request them.
- **Lifecycle and privacy.** Close restores Glow-owned native API wrappers, stops capture, and suspends debugger watchers. Page-installed replacements are preserved. Opt-in **Mask** covers common credential fields in Network details, request copies, HAR, common text and URL report fields, and values shown in the cookie and Web Storage tables. Persisted network records omit headers, bodies, queries, and fragments.
- **Inspection.** Large sibling lists page in Elements, targeted reveals remain available, and the CSS inspector identifies cascade information it cannot resolve. Sources adds deduplication, discovered scripts and stylesheets, and cancellation when switching files. Application guards against stale asynchronous updates and closes IndexedDB connections after reading.
- **Measurements and plugins.** Performance and Pharos share Web Vitals data and separate unavailable measurements from observed zero. Pharos marks incomplete header and transfer data. Framework panels are quieter while hidden or editing and State keeps the dispatch draft while actions arrive.

## Automated verification

| Check | Result |
| --- | --- |
| Chromium, mobile portrait and landscape | 14/14 scenarios passed |
| Linux WebKit, mobile portrait and landscape | 13/13 scenarios passed |
| Node checks for masking, API restoration, and Web Vitals | 4/4 passed |

The browser scenarios exercised the launcher, all 13 panels, touch and resize interactions, console evaluation and reload preservation, Fetch/XHR and masked HAR, a 2,200-sibling DOM fixture, 175 requests in bursts, a 1,800-entry console burst, storage and IndexedDB, Pharos, SPA navigation, and strict page policy. React, Vue, and Angular were exercised with controlled page fixtures. The Chromium-only scenario uses DevTools Protocol touch input for a sustained long press and a handle drag.

The inventory is broader than automated coverage. The suite does not click every control or use real versions of every supported framework.

## Safari limits and physical-device checks

- Some sites prevent page-world userscript injection. When Glow loads but the page disallows evaluation, inspection can still work and the Console shows why execution was blocked.
- Glow can read page-visible Fetch/XHR data and browser timing. Safari controls access to cross-origin details, browser-added headers, HttpOnly cookies, remote addresses, and WebSocket handshake details. Text response capture is capped at 128 KiB per body. HAR marks missing sizes and timing phases with unavailable values.
- Masking is for recognized credential names and text formats. It cannot identify every secret in arbitrary console objects, application state, or binary data. Opt-in preserved console text is stored in the inspected site’s session storage and can be read by that site.
- Firefox-specific model APIs remain unavailable. The offline explanations are included.
- The App Store Userscripts install/update flow, Safari’s on-screen keyboard and toolbar transitions, VoiceOver, iOS file sharing, and sustained use on a physical iPhone 17 Pro Max remain unverified.

Based on MobiDevTools 4.5.2 by Francesco De Stefano, under the MIT license included in `Glow.user.js`.
