import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const source = await readFile(new URL(process.env.GLOW_SCRIPT || "../Glow.user.js", import.meta.url), "utf8");
assert.match(source, /^\/\/ ==UserScript==/);
assert.match(source, /@inject-into\s+page/);
assert.match(source, /MIT License/);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({
    viewport: { width: 440, height: 956 }, hasTouch: true, isMobile: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/604.1",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const root = attach.call(this, options);
      if (this.localName === "mobidevtools-host") window.panelForTest = root;
      if (this.localName === "glow-context-menu") window.menuForTest = root;
      return root;
    };
  });
  await page.route("https://glow.test/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/payload") return route.fulfill({ json: { source: "smoke" } });
    if (path === "/Glow.user.js") return route.fulfill({ body: source, contentType: "text/javascript" });
    return route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><meta name="viewport" content="width=device-width"><title>Glow mobile fixture</title><h1>Hold here</h1><script src="/Glow.user.js"></script><script>console.log("fixture startup")</script>',
    });
  });
  await page.goto("https://glow.test/");
  const gestures = await page.context().newCDPSession(page);
  const launch = async () => {
    await gestures.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 60, y: 40 }, { x: 85, y: 40 }] });
    await gestures.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForFunction(() => document.querySelector("glow-context-menu"));
    const position = await page.evaluate(() => {
      const button = menuForTest.querySelector('[data-action="open"]');
      const rect = button.getBoundingClientRect();
      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    });
    await page.touchscreen.tap(...position);
  };
  assert.equal(await page.locator("mobidevtools-host").count(), 0);
  assert.equal(await page.locator("glow-context-menu").count(), 0);
  await launch();
  await page.waitForFunction(() => window.panelForTest?.querySelector("#mdt-root.open"));
  assert.equal(await page.locator("glow-context-menu").count(), 0);
  await page.evaluate(async () => {
    const result = await fetch("/payload");
    console.log("Glow check", await result.json());
  });
  await page.waitForFunction(() => panelForTest.textContent.includes("Glow check"));
  await page.reload();
  await page.waitForFunction(() => window.panelForTest?.textContent.includes("fixture startup"));
  await page.evaluate(() => panelForTest.querySelector("#mdt-closebtn").click());
  assert.equal(await page.locator("glow-context-menu").count(), 0);
  await launch();
  await page.waitForFunction(() => panelForTest.querySelector("#mdt-root.open"));
  assert.deepEqual(errors, []);
  console.log("Passed mobile browser checks for launcher, console, reload capture, closing, and reopening.");
} finally {
  await browser.close();
}
