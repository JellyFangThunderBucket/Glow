# Glow userscript 4.5.8

**Sources → Snippets** now saves automatically when you create, type in, rename, or delete a snippet. Return to the same site after reloading or reopening Safari and open **Sources → Snippets** again. Glow loads the code for editing and runs it only when you choose **Run**.

Snippets use this origin’s localStorage, so the protocol, host, and port must match. The website’s scripts can read this storage. Safari can remove it when clearing or evicting website data. Glow’s own **Application → Local Storage → Clear** preserves the saved snippet library. Older userscript releases kept snippets in memory for the life of the page.

Glow keeps failed saves visible in the current editor and flags unsaved changes. The next edit retries the save.

## Verification

The browser fixtures cover reloading, reopening on another page of the same site with restored storage, separating different sites, preserving snippets through Glow’s storage clear, restoring renamed snippets, persisting deletions, and recovering from a failed write. A physical iPhone restart remains unverified.

Chromium passed 24 of 24 scenarios and WebKit passed 23 of 23. All four unit checks and the standalone smoke test passed.
