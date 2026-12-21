import { copyFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("build/safari/", root);
const read = file => readFile(new URL(file, root), "utf8");
const modules = [
  "styles.js", "icons-data.js", "beautify.js", "ai.js", "inspector.js", "plugin-api.js",
  "plugins/pharos.js", "plugins/react.js", "plugins/vue.js", "plugins/angular.js", "plugins/state.js",
];
const [license, runtime, network, activation, hooks, panel, ...ui] = await Promise.all([
  read("LICENSE.txt"), read("src/runtime.js"), read("src/network.js"), read("src/activation.js"),
  read("src/panel/page-hooks.js"), read("src/panel/contentScript.js"),
  ...modules.map(name => read("src/panel/" + name)),
]);
const bundle = [
  "/*\n" + license.trimEnd() + "\n*/",
  "(() => {", '"use strict";',
  'if (typeof window[Symbol.for("glow.safari.activate")] === "function") return;',
  runtime, network,
  "function installPageHooks() {", hooks, "}",
  "function mountPanel() {", ...ui, panel, "}",
  activation, "})();", "",
].join("\n");

await mkdir(output, { recursive: true });
await cp(new URL("extension/", root), output, { recursive: true });
await copyFile(new URL("LICENSE.txt", root), new URL("LICENSE.txt", output));
await writeFile(new URL("glow.js", output), bundle);
console.log("Built " + output.pathname);
