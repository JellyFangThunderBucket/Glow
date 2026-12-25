# Glow Changes

Glow Changes adds local CSS overrides and a change log to Glow as a separate userscript. Install [Glow](../Glow.user.js) and [Glow Changes](Glow-Changes.user.js) in the same userscript manager. In Safari on iPhone, add both files to the Userscripts folder, reload a permitted website, and open **Glow → Changes**. Use Glow 4.6.1 or later for reliable restored and split plugin tabs. Both scripts need page-world access.

## Local CSS overrides

Enter CSS in **CSS Overrides** and tap **Apply preview**. **Remove applied CSS** removes the companion’s stylesheet for the current visit. **Save CSS** keeps an editable draft. To restore CSS on future visits, check **Apply saved CSS on future visits to this path** before saving. **Delete saved CSS** removes the stored copy and any active restored stylesheet. Use **Copy CSS** or **Download CSS** to move your work into your project.

Saved CSS is scoped by origin and exact pathname. Query strings and fragments share that path’s draft. On single-page apps, the companion updates the stylesheet when it detects a pathname change. Where the Navigation API is unavailable, a short polling interval provides a fallback. The companion stores up to 12 paths and about 49,000 characters of CSS per path. Storage is local to the inspected site’s origin and is readable by its scripts. Use only CSS you trust. The browser can load resources referenced by supported CSS rules according to its usual security policies.

## Change Log

Tap **Start recording**, then edit the page in Glow’s Elements panel or reproduce a styling change. Return to **Change Log** and tap a row to see before and after values. Records show observed page changes without attributing them to a user, Glow, or the site. An inline-style entry can add a generated rule to your CSS editor. Applying or saving that rule requires a separate action.

The log keeps up to 100 entries in memory. It observes `style` and `class` attributes in the top-level document. It stops when the document is hidden or unloaded. Browser stylesheet edits performed directly through CSSOM and changes inside frames or shadow roots are outside this journal. Overrides work through a page stylesheet. They cannot rewrite JavaScript, override response bodies, or take precedence over every CSS declaration.

Glow Changes does not require a build, service, native app, or modified Glow install. To remove it, disable or delete `Glow-Changes.user.js` and reload. If you want to keep or delete saved drafts before removing it, use the tab’s download or delete controls.

## Development checks

With Playwright and its browsers installed, run from the repository root:

```sh
node --check companions/Glow-Changes.user.js
node companions/changes.browser.mjs
GLOW_ENGINE=webkit node companions/changes.browser.mjs
```

The tests check registration before and after Glow opens, duplicate loading, coexistence with Network and a second plugin pane, Chrome-style preview and saved overrides, single-page-app path isolation, the bounded change log, and rotation. The WebKit test checks the engine in an automated browser. Verify installation permissions, the keyboard, and file handling on iPhone Safari separately.
