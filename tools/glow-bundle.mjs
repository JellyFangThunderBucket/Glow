import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
export const version = "4.6.3";
const source = name => read("userscript/src/" + name);
const dataURI = async (path, mime) => "data:" + mime + ";base64," + (await readFile(new URL(path, root))).toString("base64");
const panelModules = [
  "styles", "beautify", "ai", "inspector", "plugin-api",
  "plugins/pharos", "plugins/react", "plugins/vue", "plugins/angular", "plugins/state",
];

export async function bundleGlow(distribution) {
  const [license, runtime, privacy, network, vitals, themes, pixelTheme, icons, launcher, diagnostics, workspace,
    workspaceStyle, hooks, panel, activation, brandTokens, laurel, pixelFont, pixelArt, pixelLicense, ...ui] = await Promise.all([
    read("LICENSE.txt"), source("runtime.js"), source("privacy.js"), source("network.js"), source("vitals.js"),
    source("themes.js"), source("pixel-theme.js"), source("panel/icons-data.js"), source("launcher.js"), source("diagnostics.js"), source("workspace.js"),
    source("workspace-style.js"), source("panel/page-hooks.js"), source("panel/contentScript.js"), source("activation.js"),
    read("assets/brand/glow-brand.json").then(JSON.parse), readFile(new URL("extension/icons/icon32.png", root)),
    dataURI("assets/pixel/pixelify-sans.woff2", "font/woff2"), dataURI("assets/pixel/dusk.png", "image/png"),
    read("assets/pixel/OFL.txt"),
    ...panelModules.map(name => source("panel/" + name + ".js")),
  ]);
  return [
    "/*", license.trimEnd(), "*/",
    "/* Pixelify Sans is licensed under the SIL Open Font License 1.1. The dusk scene is original Glow pixel art. */",
    "/*", pixelLicense.trimEnd(), "*/",
    "(() => {", '"use strict";',
    'if (window.top !== window || typeof window[Symbol.for("glow.safari.activate")] === "function") return;',
    "const glowBrand = " + JSON.stringify({ signature: brandTokens.signature, colors: brandTokens.colors, light: brandTokens.roles.light.accent,
      dark: brandTokens.roles.dark.accent, laurel: "data:image/png;base64," + laurel.toString("base64") }) + ";",
    "const glowPixelAssets = " + JSON.stringify({ font: pixelFont, art: pixelArt }) + ";",
    "const glowDistribution = " + JSON.stringify(distribution) + ";",
    runtime, privacy, network, vitals, themes, pixelTheme, icons, launcher, diagnostics, workspace, workspaceStyle,
    "function installPageHooks() {", hooks, "}",
    "function mountPanel() {", ...ui, panel.replace("__GLOW_VERSION__", version), "}",
    activation, "})();", "",
  ].join("\n");
}
