# Glow userscript 4.5.9

Hold a spot on the page for **1.5 seconds** to open the Glow menu. Lift your finger and tap an action. The pinned **Inspect** action opens Elements with the held element selected. **Open Glow** restores the current panel, and shortcuts open Console, Sources, Network, Application, Performance, Device, Snippets, and Pharos directly.

The menu uses Glow’s selected theme and original icons. It includes reload, opening the current page or held link in a new tab, and copying the page address when the browser exposes clipboard writing. In short viewports the actions scroll, with Inspect still visible at the bottom.

A normal tap, swipe, or second finger before the hold finishes does not open the menu. Editable fields and active selections keep their native interactions. The gesture tracks the top-level web page. Safari’s toolbar and isolated embedded frames handle their own touches. With a keyboard, press **Option/Alt + Shift + G** to open the menu or **Escape** to dismiss it.

Minimize leaves capture running, and close stops it. Use the same hold gesture to reopen after either action. Sites with an open panel can still reload with Glow active for early capture.

## Verification

The automated tests exercise the hold threshold, tap and movement cancellation, suppression of the completed hold’s click, direct inspection, theme inheritance, menu sizing, and the menu actions. Safari’s native long-press callouts still need a check on a physical iPhone.

Chromium passed 26 of 26 scenarios and WebKit passed 25 of 25. All four unit checks and the standalone touch smoke test passed.
