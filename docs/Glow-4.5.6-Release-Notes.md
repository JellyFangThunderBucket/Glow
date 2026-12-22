# Glow userscript 4.5.6

- **Maximize and restore.** The square beside minimize fills Safari’s visible page area. Tap the overlapping squares to return to the previous docked height. Glow keeps the maximized setting through minimization, rotation, and reloads on the same site in the same tab.
- **Edit above the keyboard.** Tap the code in **Sources → Snippets** to edit. As the keyboard opens, Glow fits the editor above it, temporarily tucks away the Sources side panes, and keeps native text selection and clipboard editing available. The side panes return when you finish editing. This also applies to editable Workspace files.

## Verification

- Chromium passed 18 of 18 scenarios and WebKit passed 17 of 17. Both covered maximize and restore, rotation, minimize and reopen, reload, and the Elements picker.
- Both engines preserved snippet visibility and selection through simulated keyboard resizing, panning, and zoom. Chromium also passed copying from and pasting into the editor using the browser clipboard.
- The four unit checks and mobile smoke test passed.

The iPhone’s native keyboard, selection handles, and paste prompt still require physical device verification.
