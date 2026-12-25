import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const source = await readFile(new URL("./Glow-Changes.user.js", import.meta.url), "utf8");
const glow = await readFile(new URL("../Glow.user.js", import.meta.url), "utf8");
const engine = process.env.GLOW_ENGINE === "webkit" ? "webkit" : "chromium";
const browser = engine === "webkit" ? await webkit.launch() :
  await chromium.launch({ executablePath: process.env.CHROMIUM });
const site = "https://changes.glow.test";
const tab = '[data-tab="page-glow-changes"]';

async function setup(kind) {
  const page = await browser.newPage({ viewport: { width: 440, height: 956 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  page.setDefaultTimeout(10000);
  const errors = [], requests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => requests.push(request.url()));
  await page.addInitScript(() => {
    const base = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const root = base.call(this, options);
      if (this.localName === "mobidevtools-host") window.testGlow = root;
      return root;
    };
    window.nativeApis = { fetch, open: XMLHttpRequest.prototype.open, push: history.pushState };
  });
  await page.route(site + "/**", route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/Glow.user.js") return route.fulfill({ body: glow, contentType: "text/javascript" });
    if (pathname === "/Glow-Changes.user.js") return route.fulfill({ body: source, contentType: "text/javascript" });
    if (pathname === "/probe") return route.fulfill({ body: "ok", contentType: "text/plain" });
    return route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
        (kind === "early" ? '<script src="/Glow-Changes.user.js"></script>' : "") +
        '<script src="/Glow.user.js"></script><h1 id="subject" style="color: red">Page under test</h1>',
    });
  });
  await page.goto(site + "/home");
  return { page, errors, requests };
}

const clickTab = (page, selector) => page.evaluate(selector => {
  const button = window.testGlow.querySelector(selector);
  if (!button) throw new Error("Missing tab " + selector);
  button.click();
}, selector);

async function openGlow(page) {
  await page.evaluate(() => window[Symbol.for("glow.safari.activate")]());
  await page.waitForFunction(() => window.testGlow?.querySelector("#mdt-root.open"));
}

async function openChanges(page) {
  await page.waitForFunction(tab => window.testGlow?.querySelector(tab), tab);
  await clickTab(page, tab);
  await page.getByRole("button", { name: "CSS Overrides" }).waitFor();
}

const color = page => page.evaluate(() => getComputedStyle(document.querySelector("#subject")).color);
const setCss = (page, css) => page.getByRole("textbox", { name: "CSS override editor" }).fill(css);
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
async function expectColor(page, value) {
  await page.waitForFunction(value => getComputedStyle(document.querySelector("#subject")).color === value, value);
}

try {
  {
    const { page, errors, requests } = await setup("early");
    try {
      assert.equal(await page.evaluate(() => history.pushState === nativeApis.push), true);
      assert.equal(await page.evaluate(() => XMLHttpRequest.prototype.open === nativeApis.open), false,
        "Glow's existing XHR capture remains active");
      assert.equal(await page.evaluate(() => window.__MOBIDEVTOOLS_PLUGINS__.length), 1);
      await openGlow(page);
      await openChanges(page);
      assert.equal(await color(page), "rgb(255, 0, 0)");
      await setCss(page, "#subject { color: blue !important; }");
      await press(page, "Apply preview");
      await expectColor(page, "rgb(0, 0, 255)");
      await clickTab(page, '[data-tab="network"]');
      await page.evaluate(() => fetch("/probe").then(response => response.text()));
      await page.waitForFunction(() => window.testGlow.querySelector("#mdt-net-list").textContent.includes("probe"));
      await openChanges(page);
      await press(page, "Remove applied CSS");
      await expectColor(page, "rgb(255, 0, 0)");
      await press(page, "Save CSS");
      if (engine === "chromium") {
        const [download] = await Promise.all([page.waitForEvent("download"), press(page, "Download CSS")]);
        assert.equal(await readFile(await download.path(), "utf8"), "#subject { color: blue !important; }");
      }
      await page.reload();
      await page.waitForFunction(() => window.testGlow?.querySelector("#mdt-root.open"));
      await openChanges(page);
      assert.equal(await color(page), "rgb(255, 0, 0)");
      assert.match(await page.getByRole("textbox", { name: "CSS override editor" }).inputValue(), /color: blue/);
      await page.getByLabel("Apply saved CSS on future visits to this path").check();
      await press(page, "Save CSS");
      await page.reload();
      await expectColor(page, "rgb(0, 0, 255)");
      await page.waitForFunction(() => window.testGlow?.querySelector("#mdt-root.open"));
      await openChanges(page);
      await page.evaluate(() => history.pushState({}, "", "/other"));
      await expectColor(page, "rgb(255, 0, 0)");
      await page.waitForFunction(() => document.querySelector("mobidevtools-plugin-layer > div")?.shadowRoot?.querySelector("code").textContent === "/other");
      assert.equal(await page.getByRole("textbox", { name: "CSS override editor" }).inputValue(), "");
      await page.evaluate(() => history.back());
      await expectColor(page, "rgb(0, 0, 255)");
      await press(page, "Delete saved CSS");
      await expectColor(page, "rgb(255, 0, 0)");
      assert.equal(await page.evaluate(() => localStorage.getItem("glow:companion:changes:v1")), null);

      await press(page, "Change Log");
      await press(page, "Start recording");
      await clickTab(page, '[data-tab="elements"]');
      await page.evaluate(() => {
        const subject = document.querySelector("#subject");
        subject.className = "one";
        subject.className = "two";
        subject.style.color = "green";
        subject.style.color = "purple";
      });
      await openChanges(page);
      await press(page, "Change Log");
      const entries = page.locator("mobidevtools-plugin-layer details");
      assert.equal(await entries.count(), 4);
      const latest = entries.first();
      await latest.locator("summary").click();
      assert.match(await latest.textContent(), /color: green;.*color: purple;/s);
      await latest.getByRole("button", { name: "Add to CSS editor" }).click();
      assert.match(await page.getByRole("textbox", { name: "CSS override editor" }).inputValue(), /#subject \{ color: purple; \}/);
      await press(page, "Change Log");
      await press(page, "Pause recording");
      await page.evaluate(() => document.querySelector("#subject").className = "after-pause");
      assert.equal(await entries.count(), 4);

      await press(page, "Clear changes");
      await press(page, "Start recording");
      await page.evaluate(() => {
        const subject = document.querySelector("#subject");
        for (let i = 0; i < 120; i++) subject.className = "batch-" + i;
      });
      await page.waitForFunction(() => document.querySelector("mobidevtools-plugin-layer > div")?.shadowRoot?.querySelectorAll("details").length === 100);
      await press(page, "Pause recording");
      await page.setViewportSize({ width: 956, height: 440 });
      await page.waitForFunction(() => window.testGlow.querySelector("#mdt-root.glow-landscape"));
      await press(page, "CSS Overrides");
      await setCss(page, "#subject { color: green !important; }");
      await press(page, "Apply preview");
      await expectColor(page, "rgb(0, 128, 0)");
      await page.evaluate(() => {
        window.MobiDevTools.registerPanel({
          id: "peer", title: "Peer plugin",
          render(container) { container.textContent = "Independent plugin content"; },
        });
        testGlow.querySelector("#glow-workspace-button").click();
        const side = testGlow.querySelector("#glow-workspace-side");
        side.value = "page-peer";
        side.dispatchEvent(new Event("change", { bubbles: true }));
        testGlow.querySelector("#glow-workspace-button").click();
      });
      await page.getByText("Independent plugin content", { exact: true }).waitFor();
      await page.waitForFunction(() => {
        const first = document.querySelector('[data-glow-panel="page-glow-changes"]').getBoundingClientRect();
        const second = document.querySelector('[data-glow-panel="page-peer"]').getBoundingClientRect();
        return first.width > 0 && second.width > 0 && first.right <= second.left;
      });
      await page.evaluate(() => {
        const field = document.querySelector('[data-glow-panel="page-glow-changes"] > div').shadowRoot.querySelector("textarea");
        field.focus();
        Object.defineProperties(visualViewport, {
          height: { value: 240, configurable: true },
          offsetTop: { value: 10, configurable: true },
        });
        visualViewport.dispatchEvent(new Event("resize"));
      });
      await page.waitForFunction(() => {
        const layer = document.querySelector('[data-glow-panel="page-glow-changes"]');
        const peer = document.querySelector('[data-glow-panel="page-peer"]');
        return testGlow.querySelector("#mdt-root.glow-keyboard") &&
          layer.getBoundingClientRect().bottom <= 251 && getComputedStyle(peer).display === "none";
      });
      await page.evaluate(() => {
        document.querySelector('[data-glow-panel="page-glow-changes"] > div').shadowRoot.activeElement.blur();
        delete visualViewport.height;
        delete visualViewport.offsetTop;
        visualViewport.dispatchEvent(new Event("resize"));
      });
      await page.getByText("Independent plugin content", { exact: true }).waitFor();
      await press(page, "Remove applied CSS");
      await expectColor(page, "rgb(128, 0, 128)");
      assert.ok(requests.every(url => url.startsWith(site + "/")), "companion did not request any external service");
      assert.deepEqual(errors, []);
      console.log(engine + ": early registration, live preview, persistence, path scoping, recording, rotation, and Glow Network passed.");
    } finally { await page.close(); }
  }
  {
    const { page, errors } = await setup("late");
    try {
      await openGlow(page);
      await page.waitForFunction(() => typeof window.MobiDevTools?.registerPanel === "function");
      assert.equal(await page.evaluate(tab => window.testGlow.querySelector(tab), tab), null);
      assert.equal(await color(page), "rgb(255, 0, 0)");
      await page.addScriptTag({ url: site + "/Glow-Changes.user.js" });
      await page.addScriptTag({ url: site + "/Glow-Changes.user.js" });
      await openChanges(page);
      assert.equal(await page.evaluate(tab => window.testGlow.querySelectorAll(tab).length, tab), 1);
      assert.deepEqual(errors, []);
      console.log(engine + ": Glow runs independently, and late or duplicate companion installation is handled.");
    } finally { await page.close(); }
  }
} finally {
  await browser.close();
}
