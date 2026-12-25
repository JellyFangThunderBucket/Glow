import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = new URL("../../", import.meta.url);
const extension = fileURLToPath(new URL("build/safari/", root));
const manifest = JSON.parse(await readFile(new URL("build/safari/manifest.json", root), "utf8"));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.content_scripts[0].world, "MAIN");
assert.equal(manifest.content_scripts[0].run_at, "document_start");
const profile = await mkdtemp(fileURLToPath(new URL("build/extension-test-", root)));
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.CHROMIUM,
    viewport: { width: 956, height: 440 },
    ignoreDefaultArgs: ["--disable-extensions"],
    channel: process.env.CHROMIUM ? undefined : "chromium",
    args: ["--enable-unsafe-extension-debugging"],
  });
  await context.route("https://extension.glow.test/**", route => route.fulfill({
    contentType: "text/html",
    body: '<meta charset="utf-8"><title>Glow extension fixture</title><main>Native extension fixture</main>',
  }));
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(10000);
  const session = await context.browser().newBrowserCDPSession();
  const loaded = await session.send("Extensions.loadUnpacked", { path: extension });
  assert.match(loaded.id, /^[a-p]{32}$/);
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const shadow = attach.call(this, options);
      if (this.localName === "mobidevtools-host") window.glowRoot = shadow;
      return shadow;
    };
  });
  await page.goto("https://extension.glow.test/");
  await page.waitForFunction(() => typeof window[Symbol.for("glow.safari.activate")] === "function");
  await page.evaluate(() => window[Symbol.for("glow.safari.activate")]());
  try {
    await page.waitForFunction(() => window.glowRoot?.querySelector("#mdt-root.open.glow-landscape") &&
      glowRoot.querySelector("#glow-workspace-button"));
  } catch (error) {
    const state = await page.evaluate(() => ({
      panel: Boolean(document.querySelector("mobidevtools-host")), shadow: Boolean(window.glowRoot),
      viewport: [innerWidth, innerHeight], className: window.glowRoot?.querySelector("#mdt-root")?.className,
    }));
    throw new Error("Extension workspace did not open: " + JSON.stringify({ state, errors }), { cause: error });
  }
  assert.equal(await page.locator("mobidevtools-host").count(), 1);
  assert.deepEqual(errors, []);
  console.log("Passed unpacked MV3 document-start injection and shared landscape workspace in Chromium.");
} finally {
  await context?.close();
  await rm(profile, { recursive: true, force: true });
}
