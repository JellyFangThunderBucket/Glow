import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
export const version = "4.6.3";
const source = name => read("userscript/src/" + name);
const panelModules = [
  "styles", "beautify", "ai", "inspector", "plugin-api",
  "plugins/pharos", "plugins/react", "plugins/vue", "plugins/angular", "plugins/state",
];

export async function bundleGlow(distribution) {
  const [license, runtime, privacy, network, vitals, themes, icons, launcher, diagnostics, workspace,
    workspaceStyle, hooks, panel, activation, brandTokens, laurel, ...ui] = await Promise.all([
    read("LICENSE.txt"), source("runtime.js"), source("privacy.js"), source("network.js"), source("vitals.js"),
    source("themes.js"), source("panel/icons-data.js"), source("launcher.js"), source("diagnostics.js"), source("workspace.js"),
    source("workspace-style.js"), source("panel/page-hooks.js"), source("panel/contentScript.js"), source("activation.js"),
    read("assets/brand/glow-brand.json").then(JSON.parse), readFile(new URL("extension/icons/icon32.png", root)),
    ...panelModules.map(name => source("panel/" + name + ".js")),
  ]);
  return [
    "/*", license.trimEnd(), "*/", "(() => {", '"use strict";',
    'if (window.top !== window || typeof window[Symbol.for("glow.safari.activate")] === "function") return;',
    "const glowBrand = " + JSON.stringify({ signature: brandTokens.signature, colors: brandTokens.colors, light: brandTokens.roles.light.accent,
      dark: brandTokens.roles.dark.accent, laurel: "data:image/png;base64," + laurel.toString("base64") }) + ";",
    "const glowDistribution = " + JSON.stringify(distribution) + ";",
    runtime, privacy, network, vitals, themes, icons, launcher, diagnostics, workspace, workspaceStyle,
    "function installPageHooks() {", hooks, "}",
    "function mountPanel() {", ...ui, panel.replace("__GLOW_VERSION__", version), "}",
    activation, "})();", "",
  ].join("\n");
}
