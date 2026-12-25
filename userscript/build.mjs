import { writeFile } from "node:fs/promises";
import { bundleGlow, version } from "../tools/glow-bundle.mjs";

const header = `// ==UserScript==
// @name         Glow
// @namespace    Glow
// @version      ${version}
// @description  Glow developer tools for Safari
// @match        http://*/*
// @match        https://*/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==
`;
const output = new URL(process.argv[2] || "../Glow.user.js", import.meta.url);
await writeFile(output, header + await bundleGlow("userscript"));
console.log("Built " + output.pathname);
