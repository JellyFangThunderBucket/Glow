import { readFile, writeFile } from "node:fs/promises";

const root = new URL("./", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const modules = [
  "styles.js", "beautify.js", "ai.js", "inspector.js", "plugin-api.js",
  "plugins/pharos.js", "plugins/react.js", "plugins/vue.js", "plugins/angular.js", "plugins/state.js",
];
const [license, runtime, privacy, network, vitals, activation, themes, icons, launcher, hooks, panel, ...ui] = await Promise.all([
  read("../LICENSE.txt"), read("src/runtime.js"), read("src/privacy.js"), read("src/network.js"), read("src/vitals.js"),
  read("src/activation.js"), read("src/themes.js"), read("src/panel/icons-data.js"), read("src/launcher.js"), read("src/panel/page-hooks.js"),
  read("src/panel/contentScript.js"), ...modules.map(path => read("src/panel/" + path)),
]);
const header = `// ==UserScript==
// @name         Glow
// @namespace    Glow
// @version      4.5.10
// @description  Glow developer tools for Safari
// @match        http://*/*
// @match        https://*/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==`;
const bundle = [
  header, "/*", license.trimEnd(), "*/", "(() => {", '"use strict";',
  'if (window.top !== window || typeof window[Symbol.for("glow.safari.activate")] === "function") return;',
  runtime, privacy, network, vitals, themes, icons, launcher,
  "function installPageHooks() {", hooks, "}",
  "function mountPanel() {", ...ui, panel, "}",
  activation, "})();", "",
].join("\n");
const output = new URL(process.argv[2] || "../Glow.user.js", root);
await writeFile(output, bundle);
console.log("Built " + output.pathname);
