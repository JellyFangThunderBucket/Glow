# Glow 4.5.2 capability inventory

The installed userscript embeds the Safari panel and opens from a page hold menu. The baseline is the original Safari port at commit `d1466b3`. The Xcode checkout and original ZIP serve as reference artifacts.

| Area | Existing controls and workflows to preserve |
| --- | --- |
| Shell | Hold menu, inspect the held element, panel shortcuts, minimize, close, handle drag and double-tap, tab strip, overflow indicators, tab sheet, tab selection, toggle visibility, drag reorder, arrow reorder, reset, keyboard shortcuts, preferences and tab restore |
| Elements | DOM tree and expansion, breadcrumbs, refresh, search, picker and cancel, highlights, context menu, copy, hide, delete, scrolling, HTML editing, Properties / Styles / Computed / Layout / Listeners, CSS cascade and editing, rule and declaration controls, grid/flex overlays, listener filters and removal, split resizing |
| Console | Levels, filter, pause, clear, settings, timestamps, grouping, history, eager preview, REPL, completion, multiline, brackets, key row, top-level await, command-line helpers, object inspection, table, stack links, logs, errors, CSP and request messages, preservation and export, offline Explain |
| Sources | File tree, file and debugger sidebars, file tabs, close, search, go to line, pretty-print, wrapping where offered, download and ZIP, Snippets create/rename/delete/run, workspace import/folder/file and download, line bookmarks, watch expressions, XHR, event, DOM, CSP and global-listener logpoints |
| Network | Clear, preserve, filters, type chips, requests, status, size, timing, details, headers/payload/preview/response/timing, copy URL/cURL/fetch, open, HAR |
| Performance | Visible FPS and frame times, navigation phases, Web Vitals, exposed heap data, totals and slow resources |
| Application | Manifest, service workers, local and session storage, cookies, IndexedDB, Cache Storage, Shared Storage and background service rows, refresh, navigation, filter, add/edit/delete/clear where available, previews |
| Device and Guide | Environment, viewport, hardware/API fields, Guide navigation, progress dots and contextual panel shortcuts |
| Pharos | Category toggles, analyze, reload and analyze, report and comparison, category navigation, audits and findings, highlight/reveal, HTML and JSON reports |
| React and Preact | Conditional detection, component tree, expand/collapse, search, host toggle, refresh, pick, selected component navigation, props/state/hooks/context, applicable state edits, inspect in Elements, console hand-off |
| Vue | Conditional detection, component tree, expand/collapse, search, refresh, pick, navigation, props/setup/data/computed, applicable state edits, store/router context, console hand-off |
| Angular | Conditional detection, component tree, expand/collapse, search, refresh, pick, inputs/outputs, properties/signals/providers/listeners, applicable edits, console hand-off |
| State | Store selection, action filter, pause, clear, live follow, action/state/diff, time travel, dispatch, export |
| Plugins | Bundled extension-style registration, page-plugin registration and queued plugins, toolbox lifecycle, plugin styling and storage |

Browser capability boundaries include page-world injection and evaluation policy, cross-origin fetch and timing visibility, HttpOnly and wire-only credentials, IndexedDB enumeration, individual Web Vitals, and Firefox-specific on-device model APIs.
