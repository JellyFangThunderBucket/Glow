/**
 * MobiDevTools v3 — Icon paths
 *
 * Pure data: SVG path strings for the tab bar and the floating action button.
 * Encoding convention recognised by the svg() helper in contentScript.js:
 *
 *   "C<cx>,<cy>,<r>"            → <circle>
 *   "R<x>,<y>,<w>,<h>[,<rx>]"   → <rect>
 *   otherwise                   → <path d="…">
 *
 * Public API (assigned to modules.MDT_ICONS):
 *   TABS — array of { id, label, icon[] } describing each top-bar tab
 *   FAB  — array of path strings for the floating action button (re-open)
 */
"use strict";

(function () {
  if (modules.MDT_ICONS) return;

  modules.MDT_ICONS = {
    TABS: [
      { id: "elements",  label: "Elements",    icon: ["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 0-2-2z", "M9 22V12h6v10"] },
      { id: "console",   label: "Console",     icon: ["M4 17L10 11 4 5", "M12 19H20"] },
      { id: "sources",   label: "Sources",     icon: ["M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8l-6-6z", "M14 3v5h5"] },
      { id: "network",   label: "Network",     icon: ["M5 12.55a11 11 0 0 1 14.08 0", "M1.42 9a16 16 0 0 1 21.16 0", "M8.53 16.11a6 6 0 0 1 6.95 0", "C12,21,1"] },
      { id: "perf",      label: "Performance", icon: ["M12 20V10", "M18 20V4", "M6 20v-4"] },
      { id: "storage",   label: "Application", icon: ["R2,2,20,8,2", "R2,14,20,8,2", "M6 6h.01M6 18h.01"] },
      { id: "ua",        label: "Device",      icon: ["R5,2,14,20,2", "M12 18h.01"] },
      { id: "guide",     label: "Guide",       icon: ["C12,12,10", "M12 16v-4", "M12 8h.01"] }
    ],
    /* Code-brackets icon (replaces the legacy shield from < 3.6) */
    FAB: ["M16 18l6-6-6-6", "M8 6l-6 6 6 6"]
  };
})();
