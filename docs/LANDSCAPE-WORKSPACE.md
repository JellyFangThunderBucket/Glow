# Glow 4.6.0 workspace and architecture

Turn the device sideways and open Glow. If the landscape layout is at least 640 CSS pixels wide with 560 pixels visible, the **◫** toolbar button opens the workspace controls. Portrait uses the existing panel and resize handle.

- **Dock workspace** moves Glow to the left, right, or bottom. With side docking, the inspected page stays live alongside Glow and keeps its layout viewport.
- **Main panel**, **Side panel**, and **Bottom panel** select up to three inspectors. Selecting a pinned panel’s tab swaps it with the main one. A pane can move between slots, maximize, restore, collapse, or close. Drag the dividers or use the arrow keys and Home/End when focused.
- **Preset** applies built-in arrangements for page and styles, sources, requests, performance, and detected component/state tooling. Save up to eight named layouts per origin. The active landscape layout, ratios, and dock persist within the tab and origin. Portrait retains its tab and dock height independently.
- Wide panes put the Elements tree beside Styles or Computed, place open Sources navigation and debugger sections beside the editor, position Network details beside the waterfall list, and keep the Application navigator visible. Safe-area and Visual Viewport handling prioritizes the focused editor when the keyboard opens.

## Architecture audit

Before 4.6, one closed shadow root owned the frontend, but panel switching assumed one visible inspector. Plugin lifecycle hooks only tracked the active tab. Visual Viewport handling, source line virtualization, incremental DOM rendering, Console batching, and bounded Network buffers were already in place. The Xcode project embedded a Safari Web Extension built from a separate copy of the frontend and runtime.

| Area | Current implementation |
| --- | --- |
| Shared build | `tools/glow-bundle.mjs` compiles the same page runtime and frontend for the userscript and Safari Web Extension. Standalone metadata, extension manifest, popup, and native embedding remain target-specific. The original 4.5.2 archive stays available. |
| Transport and capabilities | The in-process transport exposes request, subscribe, and publish. Subscriptions are disposable and subscriber failures are isolated. Capability reporting identifies the page world, distribution, and available APIs. No privileged bridge is present. |
| Context and lifecycle | Element, request, and source selections share an in-document context. Elements and Console retain the selected DOM node and existing framework reveal hooks. A visibility diff sends plugin show/hide transitions. Rotation and docking retain panel nodes, selections, buffers, and instrumentation. |
| Scheduling | Grid placement changes in place. ResizeObserver selects each pane’s inner layout. Viewport and divider updates use animation frames. Plugins initialize on demand. HAR and source-map inputs load only when requested. |
| Bounds | Existing capture caps include 1,500 requests and a 1–4 MiB response cache. The timeline retains 120 observations and displays at most 60. Source maps are capped at 1 MiB. HAR imports allow up to 5 MiB and retain summaries for at most 1,500 requests. Optional saved Console command history caps text at 65,536 UTF-16 units and 300 commands. |

## Inspector capability audit

| Inspector | Available | Browser boundary or remaining work |
| --- | --- | --- |
| Elements and CSS | Page-visible CSSOM, cascade estimates and computed values, box model, Flex/Grid overlays, DOM and listener inspection. Diagnostics shows ARIA attributes and referenced labels, tab index, inert/hidden flags, and selected-element Web Animations state. The class editor changes the actual class attribute. Hover preview lists simple matching rules. | Browser accessibility tree, closed shadow roots, native pseudo-state forcing, DOM breakpoints, and authoritative cascade internals require privileged access. |
| Console | Lazy property/object views, autocomplete, existing helpers and snippets, Sources watches, and stack navigation. Optional reload persistence writes command text to the current tab’s site storage and is off by default. | Arbitrary execution contexts, native pause/step, and all page origins require appropriate backend access. CSP can block evaluation. |
| Network | Existing capture and waterfall with simultaneous request details. GraphQL labels infer operation information from readable envelopes. Local HAR comparison groups retained requests by method and path and compares counts and measured durations. Its summary omits query strings, URL user information, headers, and bodies. | Browser-wide blocking and transport-level replay, full initiator stacks, raw wire data, and cross-origin internals remain browser-gated. See [Network capture](NETWORK-CAPTURE.md). |
| Sources | Existing search, virtual source display, bookmarks, and snippets. An original-source action resolves standard non-indexed v3 inline or same-origin maps. Console frames with column information can open mapped source. | Indexed maps, cross-origin map reads, AST tooling, folding, local overrides of browser-loaded resources, native stepping, and coverage remain outside the shared adapter. |
| Performance | Page-observed resource durations, navigation, paint, layout shifts, long tasks, and interaction timing when exposed. Retains FPS and Web Vitals. Layout shift samples can reveal a page element when exposed. | CPU call stacks, allocation traces, coverage, screenshots, and throttling require engine access. Missing timeline entry types show as unavailable. |
| Application | Existing storage, cookies, IndexedDB, Cache Storage, service workers, and manifest tools. Storage quota shows browser estimates and persistence where exposed. | HttpOnly cookies, cross-origin storage, opaque contents, and privileged storage buckets remain browser-gated. |
| Specialist tools | Existing Pharos audit and framework/state inspection. The new diagnostics show DOM accessibility facts and animation snapshots. | Full animation editing, interaction recording and replay, a general Issues panel, memory and rendering traces, and a protocol monitor remain future work. |

The references informed the pane arrangements and timing workflow. The timeline presents actual page-observed events. A native per-function flame graph requires an inspector backend.

The [development guide](../userscript/README.md) lists the supported checks. Browser tests exercise both divider axes, docking, pane visibility, preset save/restore, reload, and repeated rotation while preserving the selected element and Console and Network sessions. The diagnostic tests exercise local HAR comparison and mapped source navigation. The [native report](IOS-EXTENSION.md) covers packaging and the compatibility matrix.

## Chromium performance baseline

The checked-in benchmark opened Glow on a document with 10,000 fixture elements, changed viewport orientation 20 times, issued 200 local fixture Fetch requests, and read heap usage after garbage collection. These are medians of three sequential paired cloud runs against 4.5.10 and 4.6.0 under the same Chromium build. Each per-run rotation percentile includes the viewport command and two animation frames.

| Measurement | 4.5.10 | 4.6.0 |
| --- | ---: | ---: |
| Open time | 343 ms | 330 ms |
| Rotation p50 | 83 ms | 101 ms |
| Rotation p95 | 156 ms | 196 ms |
| 200 fixture requests | 962 ms | 1,082 ms |
| Post-GC JavaScript heap | 4.36 MiB | 4.67 MiB |
| Browser-reported DOM nodes including fixture | 15,682 | 15,706 |

This cloud fixture showed higher rotation latency, request burst time, and retained heap with the workspace. Request timings include Playwright routing and browser scheduling. The browser suites verify functional continuity; iPhone latency and memory still need measurement on the device.
