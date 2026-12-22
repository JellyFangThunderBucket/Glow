# Glow userscript 4.5.7

## Fixes

- **Console and Network** process queued Console messages at the Pause, Resume, Export, and Clear boundaries. Failed Network resource previews can be retried. Copy feedback reflects the clipboard result.
- **Elements** keeps disabled CSS rules available for re-enabling and validates declarations before renaming or replacing them. Context menus fit the visible viewport, and the HTML edit dialog follows Safari’s keyboard.
- **Sources** scrolls hidden toolbar controls into view. Page, Snippets, and Workspace keep their own file lists when reopening Files. Line bookmarks jump to the saved line and can be removed. Expanded editors render newly visible source lines. Workspace files open for editing immediately, and **+ Files** works alongside the folder picker. Find works in editable files. If Safari needs another tap to save an archive, the ZIP control becomes **Save .zip**.
- **Application** enables Clear for storage the page can change, reports failures, and retains Glow’s own session preferences. Cookie guidance reflects what Safari exposes to page scripts.
- **State** reports connected-store actions as requests and offers jump or dispatch when there is a subscriber. Clearing history keeps the currently displayed state as the new starting point.
- **Pharos** validates the audit selection and verifies that it can save the selection before reloading. You can retry if an audit fails.

## Control checks

Chromium passed 22 of 22 scenarios and WebKit passed 21 of 21. All four unit checks and the standalone mobile smoke test passed. A separate Chromium sweep checked that every enabled button rendered in the fixture had an interaction handler. The scenarios below assert the results of specific actions.

| Area | Workflows exercised in browser fixtures |
| --- | --- |
| Shell | Launcher, panel selection and visibility, reordering and reset, theme choice, maximize and restore, resize, minimize, close, reopen and reload |
| Console | Evaluate JavaScript and promises, filter logs, pause and resume, settings, offline error explanation, persistence, export and clear |
| Network | Capture Fetch and XHR, filter, mask, open and close request details, view headers, payload, preview, response and timing, export HAR and clear |
| Elements | Search, select, expand large trees, pick and cancel, Styles, Computed, Layout and Event Listeners, toggle and restore CSS, add a declaration, reject invalid edits, apply or cancel HTML edits |
| Sources | Toolbar overflow, files and debugger, pretty-print, bookmarks, snippet create/edit/rename/run/delete, simulated keyboard and text selection, ZIP save, workspace file import, edit, search, download and remove |
| Application | Storage navigation, refresh, add and clear, cookie visibility and clear, IndexedDB records, cache and manifest views |
| Performance and Device | Frame rate, navigation timing, Safari and viewport information |
| Guide | Next and Back |
| React, Vue and Angular | Framework detection, component selection, React search, console hand-off in React and Vue, reveal in Elements from Angular |
| State | Record and compare actions, show unavailable jump, send a jump and dispatch to a subscribed store, return to latest, export JSON |
| Pharos and page plugins | Analyze, change settings, return to report, export JSON, reload with selected categories, mount a registered page plugin |

## Safari and device checks

Glow 4.5.7 uses the existing Userscripts installation. The additional browser tools are used to test the build. The script runs without a companion app or build step.

The physical iPhone still needs a pass through the system Files picker, the clipboard and download prompts, and keyboard placement with Safari’s actual toolbars. The browser fixtures simulate those viewport changes and exercise the equivalent file and clipboard paths where exposed.

Page scripts cannot use Safari’s native pause and step controls, read HttpOnly cookies, or recover data blocked by cross-origin access and timing rules. Native JavaScript debugging requires Apple’s Safari Web Inspector. Framework editing and State controls depend on the inspected app exposing the corresponding development hooks.
