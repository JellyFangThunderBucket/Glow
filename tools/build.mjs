import { copyFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { bundleGlow, version } from "./glow-bundle.mjs";

const root = new URL("../", import.meta.url);
const output = new URL(process.argv[2] || "build/safari/", root);
if (!output.pathname.endsWith("/")) throw new Error("Extension output must be a directory ending with /");
const [bundle, manifest, brandCSS, popupCSS] = await Promise.all([
  bundleGlow("web-extension"),
  readFile(new URL("extension/manifest.json", root), "utf8").then(JSON.parse),
  readFile(new URL("assets/brand/glow-brand.css", root), "utf8"),
  readFile(new URL("extension/popup.css", root), "utf8"),
]);
await mkdir(output, { recursive: true });
await cp(new URL("extension/", root), output, { recursive: true });
await Promise.all([
  copyFile(new URL("LICENSE.txt", root), new URL("LICENSE.txt", output)),
  writeFile(new URL("glow.js", output), bundle),
  writeFile(new URL("popup.css", output), brandCSS + "\n" + popupCSS),
  writeFile(new URL("manifest.json", output), JSON.stringify({ ...manifest, version }, null, 2) + "\n"),
]);
console.log("Built " + output.pathname);
