# Glow userscript 4.5.5

Open the **⋮** Panels menu and choose **Theme**. Glow applies your selection immediately and remembers it across reloads on the same site in the same Safari tab. **Glow Dark** is the default.

- **Dracula** uses the slate surfaces, purple accents, and bright syntax colors of the [Dracula palette](https://github.com/dracula/dracula-theme#color-palette).
- **Chrome DevTools Light** uses white editor surfaces, gray toolbars, blue selections, and classic light syntax colors. [Chrome DevTools color tokens](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/design_system_tokens.css)

The palette covers the floating button, panel menus, Console and Sources syntax, Elements, built-in inspectors, and the Pharos dashboard. Glow applies its styles inside its own interface. Page-authored plugins keep control of the content they render.

## Verification

- Chromium passed 16 of 16 browser scenarios, and WebKit passed 15 of 15. The theme regression test covers switching among all three palettes, computed panel and syntax colors, isolation from the page, landscape layout, and persistence through minimization, closure, and reload.
- All four unit checks and the mobile smoke test passed.
- Physical iPhone Safari and the native theme picker still require device verification.
