import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const glow = await readFile(new URL(process.env.GLOW_SCRIPT || "../../Glow.user.js", import.meta.url), "utf8");
const engine = process.env.GLOW_ENGINE === "webkit" ? "webkit" : "chromium";
const browser = engine === "webkit" ? await webkit.launch() :
  await chromium.launch({ executablePath: process.env.CHROMIUM });

const appCode = `
console.info("fixture startup");
const component = document.querySelector("#react");
const root = { tag: 3, memoizedState: {}, child: { tag: 0, type: function FixtureReact(){}, memoizedProps: { label: "react prop" } } };
root.child.return = root;
root.stateNode = { current: root, containerInfo: component };
component.__reactContainer$fixture = root;
const vueTarget = document.querySelector("#vue");
const vm = { $el: vueTarget, $options: { name: "FixtureVue" }, $data: { label: "vue prop" }, $children: [], $props: {} };
vm.$root = vm;
vueTarget.__vue__ = vm;
window.connectState = function () {
  if (window.store) return;
  window.store = window.__REDUX_DEVTOOLS_EXTENSION__.connect({ name: "Fixture counter" });
  store.init({ counter: 0 });
};
if (window.__REDUX_DEVTOOLS_EXTENSION__) connectState();
window.nativeClicks = 0;
document.querySelector("#target").addEventListener("click", () => window.nativeClicks++);
localStorage.setItem("fixture", JSON.stringify({ value: "local sample" }));
localStorage.setItem("accessToken", "private-storage");
document.cookie = "fixtureCookie=private-cookie; path=/";
window.idbReady = new Promise((resolve, reject) => {
  const open = indexedDB.open("Glow fixture", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("records");
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const tx = db.transaction("records", "readwrite");
    tx.objectStore("records").put({ greeting: "indexed sample" }, "entry");
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  };
});
`;
const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Glow engineering fixture</title><link rel="stylesheet" href="/fixture.css"><link rel="manifest" href="/manifest.json">
<script src="/Glow.user.js"></script><main><h1>Glow fixture</h1><button id="target">Inspect me</button><section id="react"></section>
<section id="vue" data-v-app></section><fixture-angular ng-version="19.0"><fixture-child _nghost-fix></fixture-child></fixture-angular>
<section id="wide">${Array.from({ length: 2200 }, (_, i) => "<span id='child-" + i + "'>Item " + i + "</span>").join("")}</section>
</main><script src="/app.js"></script>`;

async function setup(url = "https://glow.test/normal", storageState, configure) {
  const page = await browser.newPage({
    viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, reducedMotion: "reduce",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1",
    storageState,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(9000);
  await page.addInitScript(() => {
    window.originals = {
      fetch, xhrOpen: XMLHttpRequest.prototype.open, socket: WebSocket,
      write: console.warn, listen: EventTarget.prototype.addEventListener, push: history.pushState,
    };
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const root = attach.call(this, options);
      if (this.localName === "mobidevtools-host") window.glowPanel = root;
      if (this.localName === "glow-context-menu") window.glowPageMenu = root;
      return root;
    };
  });
  await page.context().route(new URL(url).origin + "/**", async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === "/Glow.user.js") return route.fulfill({ body: glow, contentType: "text/javascript" });
    if (path === "/compiled-fixture.js") return route.fulfill({ contentType: "text/javascript",
      body: 'window.mappedFixture = () => console.error("mapped fixture marker");\n//# sourceMappingURL=/compiled-fixture.js.map' });
    if (path === "/compiled-fixture.js.map") return route.fulfill({ json: {
      version: 3, sources: ["original-fixture.ts"], sourcesContent: ["const originalFixture: string = 'mapped';"], mappings: "AAAA",
    } });
    if (path === "/fixture.css") return route.fulfill({ body: "#target { color: blue; display: flex }", contentType: "text/css" });
    if (path === "/app.js") return route.fulfill({ body: appCode, contentType: "text/javascript" });
    if (path === "/manifest.json") return route.fulfill({ json: { name: "Glow fixture manifest" } });
    if (path === "/bad-source.js") return route.fulfill({ status: 404, body: "fixture 404" });
    if (path === "/slow.js") {
      await new Promise(resolve => setTimeout(resolve, 500));
      return route.fulfill({ contentType: "text/javascript", body: "const slowSource = true;" }).catch(() => {});
    }
    if (path === "/api/items") return route.fulfill({
      json: { token: "private-response", visible: "public-response" },
      headers: { "X-Sample": "visible", "X-API-Key": "private-response-header" },
    });
    if (path === "/api/exact-limit" || path === "/api/over-limit") return route.fulfill({
      body: "x".repeat(128 * 1024 + Number(path === "/api/over-limit")), contentType: "text/plain",
    });
    if (path === "/api/empty") return route.fulfill({ status: 204, body: "" });
    if (path === "/api/missing") return route.fulfill({ status: 404, body: "Missing" });
    if (path.startsWith("/burst/")) return route.fulfill({ json: { ok: true } });
    if (path === "/api/reject") return route.abort("failed");
    const headers = path === "/strict" ? { "Content-Security-Policy": "script-src 'self'; style-src 'self'; img-src 'none'" } : {};
    return route.fulfill({ contentType: "text/html", body: html, headers });
  });
  await configure?.(page);
  await page.goto(url);
  return { page, errors };
}

function ui(page) {
  const q = selector => page.evaluate(selector => glowPanel.querySelector(selector)?.textContent ?? null, selector);
  const click = selector => page.evaluate(selector => {
    const element = glowPanel.querySelector(selector);
    if (!element) throw new Error("Missing: " + selector);
    element.click();
  }, selector);
  const clickText = (text, scope = "button") => page.evaluate(({ text, scope }) => {
    const row = [...glowPanel.querySelectorAll(scope)].find(element => element.textContent.trim() === text);
    if (!row) throw new Error("Missing " + scope + ": " + text);
    row.click();
  }, { text, scope });
  const waitText = (selector, text) => page.waitForFunction(([selector, text]) =>
    window.glowPanel?.querySelector(selector)?.textContent.includes(text), [selector, text]);
  const tab = name => click('.mdt-tab[data-tab="' + name + '"]');
  const edit = (selector, value) => page.evaluate(({ selector, value }) => {
    const input = glowPanel.querySelector(selector);
    if (!input) throw new Error("Missing: " + selector);
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, { selector, value });
  const key = (selector, key) => page.evaluate(({ selector, key }) => {
    glowPanel.querySelector(selector).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  }, { selector, key });
  const run = async code => {
    await edit("#mdt-repl", code);
    await page.evaluate(() => {
      const input = glowPanel.querySelector("#mdt-repl");
      setTimeout(() => input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true })), 0);
    });
  };
  const pending = selector => page.waitForFunction(selector => Boolean(glowPanel.querySelector(selector)), selector);
  return { q, click, clickText, waitText, tab, edit, key, run, pending };
}

async function openPageMenu(page) {
  await page.keyboard.press("Alt+Shift+g");
  await page.waitForFunction(() => document.querySelector("glow-context-menu"));
}

async function choosePageAction(page, action) {
  await page.evaluate(action => glowPageMenu.querySelector('[data-action="' + action + '"]').focus(), action);
  await page.keyboard.press("Enter");
}

async function launch(page) {
  await openPageMenu(page);
  await choosePageAction(page, "open");
  await page.waitForFunction(() => window.glowPanel?.querySelector("#mdt-root.open"));
}

async function tapControl(page, selector) {
  await page.waitForFunction(selector => {
    const item = glowPanel.querySelector(selector);
    const rect = item?.getBoundingClientRect();
    if (!(rect && rect.height && rect.y >= 0 && rect.y + rect.height <= innerHeight)) return false;
    const hit = glowPanel.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return item.contains(hit);
  }, selector);
  const pos = await page.evaluate(selector => {
    const element = glowPanel.querySelector(selector);
    if (!element) throw new Error(selector);
    const r = element.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, selector);
  await page.touchscreen.tap(...pos);
}

const results = [];
async function scenario(name, fn) {
  if (process.env.GLOW_TEST_FILTER && !name.includes(process.env.GLOW_TEST_FILTER)) return;
  try { await fn(); results.push({ name, ok: true }); console.log("PASS", name); }
  catch (error) { results.push({ name, ok: false }); console.error("FAIL", name, error); }
}

try {
  const { page, errors } = await setup();
  const u = ui(page);

  await scenario("Page-menu activation without a floating button, all 13 panels, minimization, close, and independent network capture", async () => {
    assert.equal(await page.locator("mobidevtools-host").count(), 0);
    assert.equal(await page.locator("glow-launch-button").count(), 0);
    await launch(page);
    const names = await page.evaluate(() => [...glowPanel.querySelectorAll(".mdt-tab")].map(tab => tab.dataset.tab).sort());
    assert.deepEqual(names, ["elements", "console", "sources", "network", "perf", "storage", "ua", "guide", "pharos", "react", "vue", "angular", "state"].sort());
    await u.click("#mdt-minbtn");
    assert.equal(await u.q("#mdt-fab"), null);
    assert.equal(await page.locator("glow-launch-button").count(), 0);
    await launch(page);
    await u.pending("#mdt-root.open");
    await u.click("#mdt-closebtn");
    assert.equal(await page.evaluate(() =>
      fetch !== originals.fetch && XMLHttpRequest.prototype.open !== originals.xhrOpen &&
      WebSocket !== originals.socket && console.warn === originals.write &&
      EventTarget.prototype.addEventListener === originals.listen && history.pushState === originals.push), true);
    await launch(page);
    await u.pending("#mdt-root.open");
  });

  await scenario("Page menu actions open tabs, reload, dismiss, copy and fit a short landscape viewport", async () => {
    const { page: actionPage, errors: actionErrors } = await setup();
    const controls = ui(actionPage);
    try {
      await actionPage.setViewportSize({ width: 780, height: 340 });
      await openPageMenu(actionPage);
      assert.equal(await actionPage.evaluate(() => {
        const root = glowPageMenu.querySelector(".card");
        const body = root.querySelector(".list");
        const footer = root.querySelector(".footer");
        return body.scrollHeight > body.clientHeight && footer.getBoundingClientRect().bottom <= innerHeight - 7;
      }), true);
      await actionPage.keyboard.press("Escape");
      assert.equal(await actionPage.locator("glow-context-menu").count(), 0);

      if (engine === "chromium") {
        await actionPage.context().grantPermissions(["clipboard-read", "clipboard-write"]);
        await openPageMenu(actionPage);
        await choosePageAction(actionPage, "copy");
        await actionPage.waitForFunction(() => glowPageMenu.querySelector(".feedback").textContent === "Page address copied");
        assert.equal(await actionPage.evaluate(() => navigator.clipboard.readText()), actionPage.url());
        await choosePageAction(actionPage, "dismiss");
      }
      await openPageMenu(actionPage);
      const popupEvent = actionPage.waitForEvent("popup");
      await choosePageAction(actionPage, "new-tab");
      const popup = await popupEvent;
      await popup.waitForURL(actionPage.url());
      await popup.close();
      await actionPage.waitForFunction(() => !document.querySelector("glow-context-menu"));

      await openPageMenu(actionPage);
      const refreshed = actionPage.waitForEvent("framenavigated", { predicate: frame => frame === actionPage.mainFrame() });
      await choosePageAction(actionPage, "reload");
      await refreshed;
      await actionPage.waitForLoadState();
      assert.equal(await actionPage.locator("glow-context-menu").count(), 0);
      for (const tab of ["console", "sources", "network", "storage", "perf", "ua", "snippets", "pharos"]) {
        await openPageMenu(actionPage);
        await choosePageAction(actionPage, tab);
        const panel = tab === "snippets" ? "sources" : tab;
        await actionPage.waitForFunction(panel => window.glowPanel?.querySelector('.mdt-tab[data-tab="' + panel + '"].on'), panel);
        if (tab === "snippets") await controls.waitText("#mdt-snippets-nav", "No snippets yet");
        await controls.click("#mdt-minbtn");
        assert.equal(await controls.q("#mdt-fab"), null);
      }
      assert.deepEqual(actionErrors, []);
    } finally { await actionPage.close(); }
  });

  await scenario("Panel menu toggling, restore defaults, portrait/landscape sizing, and double-tap resize", async () => {
    await tapControl(page, "#mdt-menubtn");
    await u.pending("#mdt-tabmenu.on");
    const firstPanel = await page.evaluate(() => glowPanel.querySelector("#mdt-tabstrip .mdt-tab").dataset.tab);
    await u.click('#mdt-tabmenu [data-tab="' + firstPanel + '"] button[title="Move right"]');
    assert.notEqual(await page.evaluate(() => glowPanel.querySelector("#mdt-tabstrip .mdt-tab").dataset.tab), firstPanel);
    await u.click('#mdt-tabmenu [data-tab="network"] input');
    assert.equal(await page.evaluate(() => glowPanel.querySelector('.mdt-tab[data-tab="network"]').classList.contains("mdt-tab-hidden")), true);
    await u.clickText("Restore defaults", "#mdt-tabmenu button");
    await u.click("#mdt-tmback");
    const { height, x, y } = await page.evaluate(() => {
      const handle = glowPanel.querySelector("#mdt-handle").getBoundingClientRect();
      return { height: glowPanel.querySelector("#mdt-root").offsetHeight, x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 };
    });
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await page.waitForFunction(height => glowPanel.querySelector("#mdt-root").offsetHeight > height, height);
    await page.setViewportSize({ width: 956, height: 440 });
    await page.waitForFunction(() => {
      const root = glowPanel.querySelector("#mdt-root");
      return root.getBoundingClientRect().width === innerWidth && root.offsetHeight <= innerHeight;
    });
    await page.setViewportSize({ width: 440, height: 956 });
  });

  await scenario("Theme choices apply live, stay inside Glow, and survive minimizing, closing and reloading", async () => {
    const { page: themedPage, errors: themeErrors } = await setup();
    const controls = ui(themedPage);
    const picker = ".mdt-tabm-theme select";
    const pageColors = () => themedPage.evaluate(() => {
      const body = getComputedStyle(document.body);
      return [body.backgroundColor, body.color, body.colorScheme];
    });
    const readColors = () => themedPage.evaluate(() => {
      const panel = getComputedStyle(glowPanel.querySelector("#mdt-root"));
      const token = getComputedStyle(glowPanel.querySelector("#mdt-src-code .tok-kw"));
      return [panel.backgroundColor, panel.colorScheme, token.color];
    });
    const choose = value => themedPage.evaluate(({ picker, value }) => {
      const select = glowPanel.querySelector(picker);
      select.value = value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }, { picker, value });
    const menuColor = () => themedPage.evaluate(() => getComputedStyle(glowPageMenu.querySelector(".card")).backgroundColor);
    try {
      const initialPageColors = await pageColors();
      await openPageMenu(themedPage);
      assert.equal(await menuColor(), "rgb(32, 51, 69)");
      await choosePageAction(themedPage, "open");
      await controls.pending("#mdt-root.open");
      await controls.tab("sources");
      await controls.clickText("app.js", "#mdt-src-nav .mdt-tree-label");
      await controls.pending("#mdt-src-code .tok-kw");
      await tapControl(themedPage, "#mdt-menubtn");
      assert.deepEqual(await themedPage.evaluate(picker => {
        const select = glowPanel.querySelector(picker);
        return [select.value, [...select.options].map(option => option.textContent)];
      }, picker), ["glow", ["Glow", "Glow Dark", "Dracula", "Pixel", "Chrome DevTools Light"]]);
      assert.deepEqual(await readColors(), ["rgb(32, 51, 69)", "dark", "rgb(179, 208, 232)"]);
      await choose("dark");
      assert.deepEqual(await readColors(), ["rgb(30, 30, 30)", "dark", "rgb(86, 156, 214)"]);
      await choose("dracula");
      assert.deepEqual(await readColors(), ["rgb(40, 42, 54)", "dark", "rgb(255, 121, 198)"]);
      await choose("pixel");
      assert.deepEqual(await readColors(), ["rgb(247, 244, 239)", "light", "rgb(26, 79, 134)"]);
      assert.deepEqual(await themedPage.evaluate(() => {
        const root = glowPanel.querySelector("#mdt-root");
        const menu = glowPanel.querySelector("#mdt-tabmenu");
        return [
          getComputedStyle(root).borderTopWidth,
          getComputedStyle(menu).borderRadius,
          getComputedStyle(root, "::before").backgroundImage.includes("data:image/png"),
          getComputedStyle(glowPanel.querySelector(".mdt-tab")).fontFamily.includes("GlowPixel"),
          getComputedStyle(glowPanel.querySelector("#mdt-logwrap")).fontFamily.includes("GlowPixel"),
        ];
      }), ["2px", "0px", true, true, false]);
      await choose("light");
      assert.deepEqual(await readColors(), ["rgb(255, 255, 255)", "light", "rgb(170, 13, 145)"]);
      assert.deepEqual(await pageColors(), initialPageColors);
      await themedPage.setViewportSize({ width: 956, height: 440 });
      await themedPage.waitForFunction(picker => {
        const rect = glowPanel.querySelector(picker).getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= innerHeight && rect.height >= 44 && rect.right <= innerWidth;
      }, picker);
      await choose("dark");
      assert.deepEqual(await readColors(), ["rgb(30, 30, 30)", "dark", "rgb(86, 156, 214)"]);
      await choose("light");
      await controls.click("#mdt-tmback");
      await controls.click("#mdt-minbtn");
      await openPageMenu(themedPage);
      assert.equal(await menuColor(), "rgb(255, 255, 255)");
      await choosePageAction(themedPage, "open");
      await controls.click("#mdt-closebtn");
      await themedPage.reload();
      await openPageMenu(themedPage);
      assert.equal(await menuColor(), "rgb(255, 255, 255)");
      await choosePageAction(themedPage, "open");
      await tapControl(themedPage, "#mdt-menubtn");
      assert.equal(await themedPage.evaluate(picker => glowPanel.querySelector(picker).value, picker), "light");
      assert.deepEqual(themeErrors, []);
    } finally { await themedPage.close(); }
  });

  await scenario("Maximize fills the viewport and restores the docked height after rotation, minimizing and reload", async () => {
    const { page: maxPage, errors: maxErrors } = await setup();
    const controls = ui(maxPage);
    const panelHeight = () => maxPage.evaluate(() => glowPanel.querySelector("#mdt-root").offsetHeight);
    const maxLayout = () => maxPage.waitForFunction(() => {
      const root = glowPanel.querySelector("#mdt-root");
      const rect = root.getBoundingClientRect();
      const { width, height, offsetTop, offsetLeft } = visualViewport;
      return root.matches(".open.mdt-maximized") && Math.abs(rect.top - offsetTop) < 1 &&
        Math.abs(rect.left - offsetLeft) < 1 && Math.abs(rect.height - height) < 1 && Math.abs(rect.width - width) < 1;
    });
    try {
      await launch(maxPage);
      await maxPage.evaluate(() => glowPanel.querySelector("#mdt-handle")
        .dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" })));
      const dockedHeight = await panelHeight();
      await tapControl(maxPage, "#mdt-maxbtn");
      await maxLayout();
      assert.equal(await maxPage.evaluate(() => glowPanel.querySelector("#mdt-maxbtn").ariaLabel), "Restore Glow size");
      await controls.tab("elements");
      await controls.click(".mdt-pick-btn");
      assert.ok(await panelHeight() < 100);
      await controls.click("#mdt-pickbar-cancel");
      await maxLayout();
      await maxPage.setViewportSize({ width: 956, height: 440 });
      await maxLayout();
      await tapControl(maxPage, "#mdt-minbtn");
      await launch(maxPage);
      await maxLayout();
      await maxPage.reload();
      await maxLayout();
      await maxPage.setViewportSize({ width: 440, height: 956 });
      await maxLayout();
      await tapControl(maxPage, "#mdt-maxbtn");
      assert.equal(await panelHeight(), dockedHeight);
      assert.equal(await maxPage.evaluate(() => glowPanel.querySelector("#mdt-maxbtn").ariaLabel), "Maximize Glow");
      assert.deepEqual(maxErrors, []);
    } finally { await maxPage.close(); }
  });

  await scenario("Landscape workspace docks, splits, saves presets and preserves live inspector state", async () => {
    const { page: landscape, errors: workspaceErrors } = await setup();
    const controls = ui(landscape);
    async function shown(...ids) {
      await landscape.waitForFunction(ids => {
        const panes = [...glowPanel.querySelectorAll(".mdt-panel.on")].map(pane => pane.id).sort();
        return panes.join() === ids.slice().sort().join();
      }, ids);
    }
    const menu = "#glow-workspace-menu";
    const set = (name, value) => controls.edit("#glow-workspace-" + name, value).then(() =>
      landscape.evaluate(name => glowPanel.querySelector("#glow-workspace-" + name).dispatchEvent(new Event("change", { bubbles: true })), name));
    const workspaceOpen = "#glow-workspace-button";
    const dock = value => landscape.waitForFunction(value => glowPanel.querySelector("#mdt-root").dataset.glowDock === value, value);
    async function resizeSplitter(id, axis, delta) {
      const before = await landscape.evaluate(id => {
        const node = glowPanel.querySelector(id);
        const r = node.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, value: Number(node.getAttribute("aria-valuenow")) };
      }, id);
      await landscape.mouse.move(before.x, before.y);
      await landscape.mouse.down();
      await landscape.mouse.move(before.x + (axis === "x" ? delta : 0), before.y + (axis === "y" ? delta : 0), { steps: 4 });
      await landscape.mouse.up();
      await landscape.waitForFunction(({ id, value }) => Number(glowPanel.querySelector(id).getAttribute("aria-valuenow")) > value, { id, value: before.value });
    }
    try {
      await launch(landscape);
      await controls.tab("elements");
      await controls.edit("#p-elements input.mdt-tbinput", "#target");
      await controls.waitText("#mdt-dom-breadcrumb", "#target");
      await controls.click('#mdt-styles-tabs [data-st="diagnostics"]');
      await controls.waitText(".glow-dom-diagnostics", "Accessibility signals");
      const identities = await landscape.evaluate(() => {
        window.workspaceNodes = [...glowPanel.querySelectorAll(".mdt-panel")];
        return workspaceNodes.length;
      });
      await landscape.setViewportSize({ width: 956, height: 440 });
      await landscape.waitForFunction(() => glowPanel.querySelector("#mdt-root.glow-landscape"));
      await controls.click("#mdt-maxbtn");
      await controls.click(workspaceOpen);
      await set("side", "network");
      await set("bottom", "console");
      await controls.edit("#glow-workspace-preset-name", "My mobile desk");
      await controls.clickText("Save layout", menu + " button");
      await controls.click(workspaceOpen);
      await shown("p-elements", "p-console", "p-network");
      await resizeSplitter("#glow-split-columns", "x", 52);
      await resizeSplitter("#glow-split-rows", "y", 32);

      await controls.click('#p-console button[title="Console settings"]');
      await landscape.evaluate(() => {
        const option = [...glowPanel.querySelectorAll("#mdt-con-settings label")].find(node => node.textContent.includes("Save command text"));
        option.querySelector("input").click();
      });
      await controls.click('#p-console button[title="Console settings"]');
      await controls.run('$0.id + "-retained"');
      await controls.waitText("#mdt-logwrap", "target-retained");
      await landscape.evaluate(() => fetch("/api/items?workspace", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationName: "WorkspaceQuery", query: "query WorkspaceQuery { value }" }),
      }));
      await controls.edit('#p-network input[type="text"]', "graphql:workspacequery");
      await landscape.waitForFunction(() => {
        const rows = glowPanel.querySelectorAll(".mdt-net-row");
        return rows.length === 1 && rows[0].textContent.includes("items");
      });
      await controls.click(".mdt-net-row");
      await controls.clickText("Payload", "#mdt-net-detail-tabs button");
      await controls.waitText("#mdt-net-detail-body", "GraphQL operations");
      await controls.click('#p-network .glow-pane-header button[aria-label="Maximize pane"]');
      await shown("p-network");
      await controls.click('#p-network .glow-pane-header button[aria-label="Restore panes"]');
      await shown("p-elements", "p-console", "p-network");
      await controls.click('#p-network .glow-pane-header button[aria-label="Collapse pane"]');
      await shown("p-elements", "p-console");
      await controls.click(workspaceOpen);
      await controls.clickText("Expand side", menu + " button");
      await shown("p-elements", "p-console", "p-network");

      await controls.click("#mdt-maxbtn");
      // Clicking a window control outside the menu dismisses it.
      await landscape.waitForFunction(() => !glowPanel.querySelector("#glow-workspace-menu"));
      await controls.click(workspaceOpen);
      for (const position of ["left", "right", "bottom"]) {
        await set("dock", position);
        await dock(position);
        const bounds = await landscape.evaluate(() => glowPanel.querySelector("#mdt-root").getBoundingClientRect().toJSON());
        if (position === "left") assert.ok(bounds.x < 2 && bounds.width < 900);
        if (position === "right") assert.ok(bounds.x > 100 && bounds.right <= 957);
      }
      await set("preset", "Source debugging");
      await shown("p-sources", "p-network", "p-console");
      await set("custom", "My mobile desk");
      await shown("p-elements", "p-network", "p-console");
      await controls.click(workspaceOpen);
      for (let i = 0; i < 2; i++) {
        await landscape.setViewportSize({ width: 440, height: 956 });
        await shown("p-elements");
        await landscape.evaluate(() => { console.info("while rotated"); return fetch("/api/items?rotation"); });
        await landscape.setViewportSize({ width: 956, height: 440 });
        await shown("p-elements", "p-network", "p-console");
      }
      await controls.waitText("#mdt-logwrap", "while rotated");
      await controls.waitText("#mdt-dom-breadcrumb", "#target");
      assert.equal(await landscape.evaluate(() =>
        workspaceNodes.filter(node => node === glowPanel.querySelector("#" + node.id)).length), identities);
      await landscape.reload();
      await shown("p-elements", "p-network", "p-console");
      await controls.key("#mdt-repl", "ArrowUp");
      assert.equal(await landscape.evaluate(() => glowPanel.querySelector("#mdt-repl").value), '$0.id + "-retained"');
      await controls.tab("storage");
      await controls.click('[data-section="quota"]');
      await landscape.waitForFunction(() => /Storage quota|Estimated quota/.test(glowPanel.querySelector("#mdt-app-table-wrap").textContent));
      await controls.tab("perf");
      await controls.waitText(".glow-observed-timeline", "Observed performance timeline");
      assert.deepEqual(workspaceErrors, []);
    } finally { await landscape.close(); }
  });

  await scenario("Local HAR comparison and source map navigation expose only supported data", async () => {
    const { page: diagnostic, errors: diagnosticErrors } = await setup();
    const controls = ui(diagnostic);
    try {
      await launch(diagnostic);
      await controls.tab("network");
      await diagnostic.evaluate(() => fetch("/api/items?access_token=live-secret"));
      await controls.clickText("Compare HAR", "#p-network button");
      await diagnostic.evaluate(() => {
        const file = glowPanel.querySelector(".glow-har-compare input");
        const transfer = new DataTransfer();
        transfer.items.add(new File([JSON.stringify({ log: { entries: [{
          request: { method: "GET", url: location.origin + "/api/items?token=import-secret" },
          response: { status: 200 }, time: 120,
        }] } })], "baseline.har", { type: "application/json" }));
        file.files = transfer.files;
        file.dispatchEvent(new Event("change"));
      });
      await controls.waitText(".glow-har-compare", "120 ms avg");
      assert.ok(!(await controls.q(".glow-har-compare")).includes("secret"));
      await controls.clickText("Close", ".glow-har-compare button");

      await controls.tab("console");
      await diagnostic.evaluate(() => new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/compiled-fixture.js";
        script.onload = () => { window.mappedFixture(); resolve(); };
        script.onerror = reject;
        document.head.append(script);
      }));
      await controls.waitText("#mdt-logwrap", "mapped fixture marker");
      await diagnostic.evaluate(() => {
        const marker = [...glowPanel.querySelectorAll("#mdt-logwrap .mdt-logentry")].find(row => row.textContent.includes("mapped fixture marker"));
        marker.querySelector('[aria-label="Open original source from map"]').click();
      });
      await controls.waitText("#mdt-src-filetabs", "original-fixture.ts");
      await controls.waitText("#mdt-src-code", "originalFixture");
      assert.deepEqual(diagnosticErrors, []);
    } finally { await diagnostic.close(); }
  });

  await scenario("Snippet selection and text input stay visible in a shrunken and panned keyboard viewport", async () => {
    const { page: editPage, errors: editErrors } = await setup();
    const controls = ui(editPage);
    const setVisualViewport = metrics => editPage.evaluate(metrics => {
      for (const [name, value] of Object.entries(metrics)) {
        Object.defineProperty(visualViewport, name, { configurable: true, value });
      }
      visualViewport.dispatchEvent(new Event("resize"));
      visualViewport.dispatchEvent(new Event("scroll"));
    }, metrics);
    const selection = () => editPage.evaluate(() => {
      const editor = glowPanel.querySelector(".mdt-snip-ta");
      return editor.value.slice(editor.selectionStart, editor.selectionEnd);
    });
    const keyboardLayout = () => editPage.waitForFunction(() => {
      const root = glowPanel.querySelector("#mdt-root");
      const editor = glowPanel.querySelector(".mdt-snip-ta");
      const rect = editor.getBoundingClientRect();
      const { offsetTop, offsetLeft, width, height } = visualViewport;
      const inside = rect.top >= offsetTop && rect.bottom <= offsetTop + height + 1 &&
        rect.left >= offsetLeft && rect.right <= offsetLeft + width + 1;
      return root.matches(".glow-keyboard.glow-source-editing") && inside && rect.height >= 65 &&
        glowPanel.activeElement === editor && getComputedStyle(glowPanel.querySelector("#mdt-src-nav")).display === "none";
    });
    try {
      await launch(editPage);
      await controls.tab("sources");
      await controls.clickText("Snippets", "#mdt-src-subtabs button");
      await tapControl(editPage, "#mdt-snippets-new-btn");
      const dockedHeight = await editPage.evaluate(() => glowPanel.querySelector("#mdt-root").offsetHeight);
      await tapControl(editPage, ".mdt-snip-ta");

      const initial = Array.from({ length: 40 }, (_, i) => "// Line " + i).join("\n");
      await controls.edit(".mdt-snip-ta", initial);
      await editPage.evaluate(() => {
        const editor = glowPanel.querySelector(".mdt-snip-ta");
        editor.setSelectionRange(0, 9);
      });
      await setVisualViewport({ height: 520, offsetTop: 400 });
      await keyboardLayout();
      assert.equal(await selection(), "// Line 0");
      await setVisualViewport({ width: 360, height: 265, offsetTop: 450, offsetLeft: 50, scale: 1.15 });
      await keyboardLayout();
      assert.equal(await selection(), "// Line 0");
      if (engine === "chromium") {
        await editPage.context().grantPermissions(["clipboard-read", "clipboard-write"]);
        await editPage.keyboard.press("Control+c");
        assert.equal(await editPage.evaluate(() => navigator.clipboard.readText()), "// Line 0");
        await editPage.evaluate(() => navigator.clipboard.writeText("// Pasted"));
        await editPage.keyboard.press("Control+v");
      } else {
        await editPage.keyboard.insertText("// Pasted");
      }
      await editPage.waitForFunction(() => glowPanel.querySelector(".mdt-snip-ta").value.startsWith("// Pasted\n// Line 1"));
      await editPage.evaluate(() => {
        const editor = glowPanel.querySelector(".mdt-snip-ta");
        editor.setSelectionRange(editor.value.length, editor.value.length);
      });
      await setVisualViewport({ width: 360, height: 180, offsetTop: 410, offsetLeft: 50, scale: 1.15 });
      await keyboardLayout();
      assert.equal(await editPage.evaluate(() => {
        const editor = glowPanel.querySelector(".mdt-snip-ta");
        return editor.scrollTop + editor.clientHeight >= editor.scrollHeight - 11;
      }), true);
      await setVisualViewport({ width: 440, height: 956, offsetTop: 0, offsetLeft: 0, scale: 1 });
      await editPage.waitForFunction(height => {
        const root = glowPanel.querySelector("#mdt-root");
        const nav = glowPanel.querySelector("#mdt-src-nav");
        return !root.matches(".glow-source-editing, .glow-keyboard") && root.offsetHeight === height && nav.offsetHeight > 0;
      }, dockedHeight);
      await editPage.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").blur());
      await controls.click(".mdt-snippet-item");
      assert.equal(await editPage.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").value), initial.replace("// Line 0", "// Pasted"));
      await tapControl(editPage, "#mdt-maxbtn");
      await tapControl(editPage, ".mdt-snip-ta");
      await setVisualViewport({ height: 410, offsetTop: 410 });
      await keyboardLayout();
      await setVisualViewport({ height: 956, offsetTop: 0 });
      await editPage.waitForFunction(() => {
        const root = glowPanel.querySelector("#mdt-root");
        return root.matches(".mdt-maximized:not(.glow-source-editing)") && root.offsetHeight === 956;
      });
      assert.deepEqual(editErrors, []);
    } finally { await editPage.close(); }
  });

  await scenario("Snippets survive reload and fresh site visits, remain site-scoped, and stay deleted", async () => {
    const { page: saved, errors: savedErrors } = await setup();
    const controls = ui(saved);
    const showSnippets = async u => {
      await u.tab("sources");
      await u.clickText("Snippets", "#mdt-src-subtabs button");
    };
    const code = "window.fixtureSnippetRan = true;\n77";
    try {
      await launch(saved);
      await showSnippets(controls);
      await controls.click("#mdt-snippets-new-btn");
      await controls.click(".mdt-snip-act.rename");
      await controls.edit(".snip-rename-inp", "Saved fixture");
      await controls.key(".snip-rename-inp", "Enter");
      await controls.edit(".mdt-snip-ta", code);
      await saved.reload();
      await controls.pending("#mdt-root.open");
      await showSnippets(controls);
      await controls.waitText(".mdt-snippet-item", "Saved fixture");
      await controls.click(".mdt-snippet-item");
      assert.equal(await saved.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").value), code);
      assert.equal(await saved.evaluate(() => Boolean(window.fixtureSnippetRan)), false);

      await controls.tab("storage");
      const storage = await controls.q("#mdt-app-table-wrap");
      assert.ok(!storage.includes("Saved fixture"));
      saved.once("dialog", dialog => dialog.accept());
      await controls.click("#mdt-app-toolbar button.danger");
      assert.equal(await saved.evaluate(() => localStorage.getItem("fixture")), null);
      const durableState = await saved.context().storageState();

      const { page: fresh } = await setup("https://glow.test/another-page", durableState);
      try {
        await launch(fresh);
        const reopened = ui(fresh);
        await showSnippets(reopened);
        await reopened.waitText(".mdt-snippet-item", "Saved fixture");
        await reopened.click(".mdt-snippet-item");
        assert.equal(await fresh.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").value), code);
        fresh.once("dialog", dialog => dialog.accept());
        await reopened.click(".mdt-snip-act.del");
        await fresh.reload();
        await reopened.pending("#mdt-root.open");
        await showSnippets(reopened);
        await reopened.waitText("#mdt-snippets-list", "No snippets yet");
      } finally { await fresh.close(); }

      const { page: other } = await setup("https://other.glow.test/normal", durableState);
      try {
        await launch(other);
        const separate = ui(other);
        await showSnippets(separate);
        await separate.waitText("#mdt-snippets-list", "No snippets yet");
      } finally { await other.close(); }
      assert.deepEqual(savedErrors, []);
    } finally { await saved.close(); }
  });

  await scenario("A failed snippet write keeps the draft visible and retries with the next edit", async () => {
    const { page: retry, errors: retryErrors } = await setup();
    const controls = ui(retry);
    try {
      await launch(retry);
      await controls.tab("sources");
      await controls.clickText("Snippets", "#mdt-src-subtabs button");
      await retry.evaluate(() => {
        const setItem = Storage.prototype.setItem;
        window.restoreSnippetWrites = () => { Storage.prototype.setItem = setItem; };
        Storage.prototype.setItem = function (key, value) {
          if (key.startsWith("glow:snippet:")) throw new DOMException("Fixture quota", "QuotaExceededError");
          return setItem.call(this, key, value);
        };
      });
      await controls.click("#mdt-snippets-new-btn");
      await controls.edit(".mdt-snip-ta", "const draft = 'unsaved';");
      await controls.waitText("#mdt-snippet-save-status", "Unsaved changes");
      assert.equal(await retry.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").value), "const draft = 'unsaved';");
      await retry.evaluate(() => window.restoreSnippetWrites());
      await controls.edit(".mdt-snip-ta", "const draft = 'saved';");
      await controls.waitText("#mdt-snippet-save-status", "Saves on this site");
      assert.equal(await retry.evaluate(() => {
        const key = Object.keys(localStorage).find(key => key.startsWith("glow:snippet:"));
        return JSON.parse(localStorage.getItem(key)).code;
      }), "const draft = 'saved';");
      assert.deepEqual(retryErrors, []);
    } finally { await retry.close(); }
  });

  await scenario("Resize owns its touch sequence and keeps the page anchored at the bottom", async () => {
    const fixture = await setup();
    const resizePage = fixture.page;
    await launch(resizePage);
    try {
      await resizePage.evaluate(() => {
        // Make the document scrollable independently of the panel.
        document.querySelector("main").style.minHeight = "5000px";
        glowPanel.querySelector("#mdt-handle").dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
        window.scrollTo(0, document.documentElement.scrollHeight);
      });

      const result = await resizePage.evaluate(async () => {
        const handle = glowPanel.querySelector("#mdt-handle");
        const panel = glowPanel.querySelector("#mdt-root");
        const spacer = document.querySelector("glow-page-spacer");
        const handleRect = handle.getBoundingClientRect();
        const y = handleRect.y + handleRect.height / 2;
        const x = handleRect.x + handleRect.width / 2;
        const before = { scroll: window.scrollY, height: panel.offsetHeight, spacer: spacer.offsetHeight };
        function touch(type, clientY, active) {
          const touch = { identifier: 5, clientX: x, clientY };
          const event = new Event(type, { cancelable: true, bubbles: true, composed: true });
          Object.defineProperties(event, {
            touches: { value: active ? [touch] : [] },
            changedTouches: { value: [touch] },
          });
          handle.dispatchEvent(event);
          return event.defaultPrevented;
        }
        const startCancelled = touch("touchstart", y, true);
        const moveCancelled = touch("touchmove", y + 160, true);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const during = { top: handle.getBoundingClientRect().top, scroll: window.scrollY, spacer: spacer.offsetHeight };
        touch("touchend", y + 160, false);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const after = { scroll: window.scrollY, height: panel.offsetHeight, spacer: spacer.offsetHeight };

        // Once the page scrolls up naturally, previously reserved space can shrink.
        window.scrollTo(0, 300);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return { before, after, during, startCancelled, moveCancelled,
          top: handleRect.top, remainingSpacer: spacer.offsetHeight, finalScroll: window.scrollY };
      });
      assert.ok(result.before.scroll > 3000);
      assert.equal(result.startCancelled, true);
      assert.equal(result.moveCancelled, true);
      assert.ok(result.during.top > result.top + 120, JSON.stringify(result));
      assert.equal(result.during.scroll, result.before.scroll);
      assert.equal(result.during.spacer, result.before.spacer);
      assert.equal(result.after.scroll, result.before.scroll);
      assert.equal(result.after.height, result.before.height - 160);
      assert.equal(result.after.spacer, result.before.spacer);
      assert.equal(result.finalScroll, 300);
      assert.equal(result.remainingSpacer, result.after.height);
      if (engine === "chromium") {
        const gesture = await resizePage.context().newCDPSession(resizePage);
        const touch = (type, points = []) => gesture.send("Input.dispatchTouchEvent", { type, touchPoints: points });
        try {
          const handleStart = await resizePage.evaluate(() => {
            const rect = glowPanel.querySelector("#mdt-handle").getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
          });
          await touch("touchStart", [handleStart]);
          await touch("touchMove", [{ x: handleStart.x, y: handleStart.y + 90 }]);
          await touch("touchEnd");
          await resizePage.waitForFunction(height => glowPanel.querySelector("#mdt-root").offsetHeight < height - 60, result.after.height);
          assert.equal(await resizePage.evaluate(() => window.scrollY), 300);

          // The next swipe starts on the web page, above the resize control.
          await touch("touchStart", [{ x: 120, y: 210 }]);
          await touch("touchMove", [{ x: 120, y: 160 }]);
          await touch("touchMove", [{ x: 120, y: 70 }]);
          await touch("touchEnd");
          await resizePage.waitForFunction(() => window.scrollY > 350);
        } finally {
          await gesture.detach();
        }
      }
      assert.deepEqual(fixture.errors, []);
    } finally {
      await resizePage.close();
    }
  });

  await scenario("Console REPL, top-level await, filters, settings, error explanation, and preservation", async () => {
    await u.tab("console");
    await u.run("let glowFixture = 40");
    await u.run("glowFixture + 2");
    await u.waitText("#mdt-logwrap .result:last-child", "42");
    await u.run("await Promise.resolve('async check')");
    await u.waitText("#mdt-logwrap .result:last-child", "async check");
    await page.evaluate(() => console.error(new TypeError("Cannot read properties of undefined")));
    await u.waitText("#mdt-logwrap", "Cannot read properties");
    await u.click(".mdt-ai-ask");
    await u.waitText(".mdt-ai-x", "Explanation");
    await u.edit("#mdt-con-filter", "async check");
    assert.ok(!(await u.q("#mdt-logwrap")).includes("Cannot read properties"));
    await u.edit("#mdt-con-filter", "");
    await u.click('button[title="Console settings"]');
    await u.click("#mdt-con-settings .mdt-con-ck input");
    await page.evaluate(() => console.info("persist this immediately"));
    await page.waitForTimeout(80);
    await page.reload();
    await u.waitText("#mdt-logwrap", "fixture startup");
    await u.waitText("#mdt-logwrap", "persist this immediately");
  });

  await scenario("Console pause, resume, export, and clear affect the captured log", async () => {
    await u.tab("console");
    await tapControl(page, 'button[title="Pause log"]');
    await page.evaluate(() => console.warn("paused fixture message"));
    await tapControl(page, 'button[title="Resume log"]');
    await page.evaluate(() => console.warn("resumed fixture message"));
    await u.waitText("#mdt-logwrap", "resumed fixture message");
    assert.ok(!(await u.q("#mdt-logwrap")).includes("paused fixture message"));
    const download = page.waitForEvent("download");
    await u.click('button[title="Export log"]');
    assert.match(await readFile(await (await download).path(), "utf8"), /resumed fixture message/);
    await tapControl(page, 'button[title^="Clear console"]');
    assert.ok(!(await u.q("#mdt-logwrap")).includes("resumed fixture message"));
  });

  await scenario("Network captures before opening and after closing, including same-origin frames, beacons, and form intent", async () => {
    const { page: netPage, errors: netErrors } = await setup();
    const controls = ui(netPage);
    try {
      await netPage.evaluate(async () => {
        const response = await fetch(new Request("/api/items?early-capture", { method: "POST", body: "untouched" }));
        if ((await response.json()).visible !== "public-response") throw Error("App response stream changed");
        navigator.sendBeacon("/api/empty?early-beacon", "beacon");
        const form = document.createElement("form");
        form.action = "/api/empty?form-observed";
        form.addEventListener("submit", event => event.preventDefault());
        document.body.append(form);
        form.requestSubmit();
        const frame = document.createElement("iframe");
        await new Promise(resolve => {
          frame.onload = () => { frame.originalFetch = frame.contentWindow.fetch; resolve(); };
          frame.src = "about:blank";
          document.body.append(frame);
        });
      });
      await netPage.waitForFunction(() => {
        const frame = document.querySelector("iframe");
        return frame.contentWindow.fetch !== frame.originalFetch;
      });
      await netPage.evaluate(() => document.querySelector("iframe").contentWindow.fetch("/api/items?frame-capture"));
      await launch(netPage);
      await controls.tab("network");
      for (const name of ["early-capture", "early-beacon", "form-observed", "frame-capture"]) {
        await controls.waitText("#mdt-net-list", name);
      }
      const count = await netPage.evaluate(() => [...glowPanel.querySelectorAll(".mdt-net-row")]
        .filter(row => row.textContent.includes("early-capture")).length);
      assert.equal(count, 1);
      await controls.click("#mdt-closebtn");
      await netPage.evaluate(() => fetch("/api/items?closed-capture"));
      await launch(netPage);
      await controls.tab("network");
      await controls.waitText("#mdt-net-list", "closed-capture");
      assert.deepEqual(netErrors, []);
    } finally { await netPage.close(); }
  });

  await scenario("Network observes WebSocket frames and EventSource messages without changing delivery", async () => {
    const { page: channels, errors: channelErrors } = await setup(undefined, undefined, async page => {
      await page.routeWebSocket("wss://glow.test/fixture-socket", socket => {
        socket.onMessage(text => socket.send("echo: " + text));
      });
      await page.route("https://glow.test/fixture-events", route => route.fulfill({
        contentType: "text/event-stream", body: "data: fixture SSE\n\n",
      }));
    });
    const controls = ui(channels);
    async function selectChannel(source, name) {
      await controls.edit('#p-network input[type="text"]', "source:" + source);
      await channels.waitForFunction(name => {
        const rows = glowPanel.querySelectorAll("#mdt-net-list .mdt-net-row");
        return rows.length === 1 && rows[0].textContent.includes(name);
      }, name);
      await controls.click("#mdt-net-list .mdt-net-row");
    }
    try {
      const observed = await channels.evaluate(() => Promise.all([
        new Promise((resolve, reject) => {
          const socket = new WebSocket("wss://glow.test/fixture-socket");
          socket.onopen = () => socket.send("fixture frame");
          socket.onmessage = event => { resolve(event.data); socket.close(1000); };
          socket.onerror = () => reject(new Error("Fixture WebSocket failed"));
        }),
        new Promise((resolve, reject) => {
          const source = new EventSource("/fixture-events");
          source.onmessage = event => { resolve(event.data); source.close(); };
          source.onerror = () => reject(new Error("Fixture EventSource failed"));
        }),
      ]));
      assert.deepEqual(observed, ["echo: fixture frame", "fixture SSE"]);
      await launch(channels);
      await controls.tab("network");
      await selectChannel("websocket", "fixture-socket");
      await controls.clickText("Payload", "#mdt-net-detail-tabs button");
      await controls.waitText("#mdt-net-detail-body", "fixture frame");
      await controls.clickText("Response", "#mdt-net-detail-tabs button");
      await controls.waitText("#mdt-net-detail-body", "echo: fixture frame");
      await controls.clickText("Mask", "#p-network button");
      await controls.waitText("#mdt-net-detail-body", "[redacted]");
      await selectChannel("eventsource", "fixture-events");
      await controls.waitText("#mdt-net-detail-body", "[redacted]");
      await controls.clickText("Mask", "#p-network button");
      await controls.waitText("#mdt-net-detail-body", "fixture SSE");
      assert.deepEqual(channelErrors, []);
    } finally { await channels.close(); }
  });

  await scenario("Network Fetch/XHR, status transition, masking, explicit bodies, HAR and burst capture", async () => {
    await u.tab("network");
    await u.edit('#p-network input[type="text"]', "status:200 method:post");
    await page.evaluate(async () => {
      await fetch("/api/items?token=private-query", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer private-header" },
        body: JSON.stringify({ password: "private-payload", key: "public-payload" }),
      });
      await new Promise(resolve => {
        const request = new XMLHttpRequest();
        request.open("GET", "/api/empty");
        request.onloadend = resolve;
        request.send();
      });
    });
    await u.waitText("#mdt-net-list", "items");
    await u.clickText("Mask", "#p-network button");
    await u.click(".mdt-net-row");
    const headers = await u.q("#mdt-net-detail-body");
    assert.ok(headers.includes("[redacted]"));
    assert.ok(!headers.includes("private-header") && !headers.includes("private-query"));
    await u.clickText("Payload", "#mdt-net-detail-tabs button");
    await u.waitText("#mdt-net-detail-body", "public-payload");
    assert.ok(!(await u.q("#mdt-net-detail-body")).includes("private-payload"));
    await u.clickText("Response", "#mdt-net-detail-tabs button");
    await u.waitText("#mdt-net-detail-body", "public-response");
    assert.ok(!(await u.q("#mdt-net-detail-body")).includes("private-response"));
    await u.clickText("Preview", "#mdt-net-detail-tabs button");
    await u.waitText("#mdt-net-detail-body", "public-response");
    await u.clickText("Timing", "#mdt-net-detail-tabs button");
    await u.waitText("#mdt-net-detail-body", "Timings");
    await u.click('button[title="Close details"]');
    await u.edit('#p-network input[type="text"]', "status:204");
    await u.waitText("#mdt-net-list", "204");
    await u.edit('#p-network input[type="text"]', "");
    await page.evaluate(async () => {
      for (let i = 0; i < 5; i++) {
        await Promise.all(Array.from({ length: 35 }, (_, j) => fetch("/burst/" + (i * 35 + j))));
      }
    });
    await u.waitText("#mdt-net-list", "174");
    const result = await page.evaluate(() => {
      const rows = [...glowPanel.querySelectorAll(".mdt-net-row")];
      return { duplicates: rows.filter(row => row.querySelector(".nc-name")?.textContent === "174").length, size: rows.length };
    });
    assert.equal(result.duplicates, 1);
    assert.ok(result.size > 175);
    await page.evaluate(async () => {
      for (const name of ["exact-limit", "over-limit"]) await (await fetch("/api/" + name)).text();
    });
    await u.waitText("#mdt-net-list", "over-limit");
    const download = page.waitForEvent("download");
    await u.click('button[title="Export HAR"]');
    const harFile = await download;
    const archive = JSON.parse(await readFile(await harFile.path(), "utf8"));
    const item = archive.log.entries.find(entry => entry.request.method === "POST" && entry.request.url.includes("/api/items"));
    assert.equal(item.response.status, 200);
    assert.ok(!JSON.stringify(item).includes("private-"));
    for (const [name, state] of [["exact-limit", "captured"], ["over-limit", "truncated"]]) {
      const entry = archive.log.entries.find(entry => entry.request.url.endsWith("/api/" + name));
      assert.equal(entry._glow.responseBodyState, state);
      assert.equal(entry.response.content.text.length, 128 * 1024);
    }
    await u.click('button[title="Clear network log"]');
    assert.equal(await page.evaluate(() => glowPanel.querySelectorAll(".mdt-net-row").length), 0);
  });

  await scenario("Elements selector/reveal, large sibling paging, style and layout views, and picker", async () => {
    await u.tab("elements");
    const search = '#p-elements input[placeholder="CSS selector or search…"]';
    await u.edit(search, "#child-1800");
    await page.evaluate(selector => glowPanel.querySelector(selector).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })), search);
    await u.waitText(".mdt-drow2.sel", "child-1800");
    assert.ok(await page.evaluate(() => glowPanel.querySelectorAll(".mdt-drow2").length < 400));
    await u.click(".mdt-dom-more");
    await u.waitText("#mdt-dom-tree", "child-239");
    await u.clickText("Computed", "#mdt-dom-side button");
    await u.waitText("#mdt-dom-side", "Box Model");
    await u.clickText("Layout", "#mdt-dom-side button");
    await u.waitText("#mdt-dom-side", "Box Model");
    await u.click(".mdt-pick-btn");
    await u.pending(".mdt-picking");
    await u.click("#mdt-pickbar-cancel");
    assert.equal(await u.q(".mdt-picking"), null);
  });

  await scenario("Sources load, virtual source display, pretty-print and debugger panels", async () => {
    await u.tab("sources");
    await u.clickText("app.js", "#mdt-src-nav .mdt-tree-label");
    await u.waitText("#mdt-src-code", "fixture startup");
    await u.click("#mdt-src-prettybtn");
    await u.waitText("#mdt-src-statusbar", "✓");
    await u.clickText("🐛 Debugger", "button");
    await u.waitText("#mdt-src-dbg", "Watch");
    await u.clickText("Snippets", "#mdt-src-subtabs button");
    await u.click("#mdt-snippets-new-btn");
    await u.pending(".mdt-snippet-item");
  });

  await scenario("Style editing validates input and disabled declarations can be restored after switching tabs", async () => {
    await page.evaluate(() => {
      const node = document.querySelector("#target");
      node.style.color = "red";
      node.onclick = () => window.nativeClicks++;
    });
    await u.tab("elements");
    const search = '#p-elements input[placeholder="CSS selector or search…"]';
    await u.edit(search, "#target");
    await u.key(search, "Enter");
    await u.clickText("Styles", "#mdt-styles-tabs button");
    const rule = '#mdt-styles-body .mdt-style-block:first-child';
    await u.click(rule + ' input[aria-label="Toggle color"]');
    assert.equal(await page.evaluate(() => document.querySelector("#target").style.color), "");
    await u.clickText("Computed", "#mdt-styles-tabs button");
    await u.clickText("Styles", "#mdt-styles-tabs button");
    await u.click(rule + ' input[aria-label="Toggle color"]');
    assert.equal(await page.evaluate(() => document.querySelector("#target").style.color), "red");
    await u.click(rule + " .mdt-style-prop");
    await u.edit(rule + " .mdt-style-editinput", "imaginary-property");
    await u.key(rule + " .mdt-style-editinput", "Enter");
    await u.waitText(".mdt-toast", "Invalid CSS declaration");
    assert.equal(await page.evaluate(() => document.querySelector("#target").style.color), "red");
    await u.click(rule + ' button[title="Add property"]');
    await u.edit(rule + ' input[placeholder="property"]', "padding-left");
    await u.key(rule + ' input[placeholder="property"]', "Enter");
    await u.edit(rule + ' input[placeholder="value"]', "11px");
    await u.key(rule + ' input[placeholder="value"]', "Enter");
    assert.equal(await page.evaluate(() => document.querySelector("#target").style.paddingLeft), "11px");
    await u.clickText("Event Listeners", "#mdt-styles-tabs button");
    await u.waitText("#mdt-listeners-body", "onclick");
    const menu = () => page.evaluate(() => glowPanel.querySelector(".mdt-drow2.sel")
      .dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 430, clientY: 920 })));
    await menu();
    await u.clickText("Edit as HTML", "div > span");
    await u.edit(".mdt-html-editor textarea", '<button id="target">updated fixture</button>');
    await u.clickText("Cancel", ".mdt-html-editor button");
    assert.equal(await page.locator("#target").textContent(), "Inspect me");
    await menu();
    await u.clickText("Edit as HTML", "div > span");
    await u.edit(".mdt-html-editor textarea", '<button id="target">updated fixture</button>');
    await u.clickText("Apply", ".mdt-html-editor button");
    assert.equal(await page.locator("#target").textContent(), "updated fixture");
  });

  await scenario("Sources overflow, bookmarks, snippets, ZIP and Workspace editing produce the expected results", async () => {
    const { page: sourcePage, errors: sourceErrors } = await setup();
    const controls = ui(sourcePage);
    try {
      await launch(sourcePage);
      await controls.tab("sources");
      await sourcePage.setViewportSize({ width: 255, height: 800 });
      await tapControl(sourcePage, "#mdt-src-stab-more");
      assert.ok(await sourcePage.evaluate(() => glowPanel.querySelector("#mdt-src-tools").scrollLeft > 0));
      await tapControl(sourcePage, "#mdt-src-stab-more");
      assert.equal(await sourcePage.evaluate(() => glowPanel.querySelector("#mdt-src-tools").scrollLeft), 0);
      await sourcePage.setViewportSize({ width: 440, height: 956 });
      await controls.clickText("Page", "#mdt-src-subtabs button");
      await controls.clickText("app.js", "#mdt-src-nav .mdt-tree-label");
      await controls.waitText("#mdt-src-code", "fixture startup");
      await controls.click('.mdt-src-line[data-line="3"] .mdt-src-ln');
      await controls.clickText("🐛 Debugger", "#mdt-src-mobile-bar button");
      await controls.waitText("#mdt-src-dbg", "app.js");
      await controls.clickText("app.js", "#mdt-src-dbg .mdt-dbg-bp-label");
      await controls.pending('.mdt-src-line.hl[data-line="3"]');
      await controls.click('button[aria-label="Remove bookmark from line 3"]');
      assert.equal(await controls.q('.mdt-src-line.bp[data-line="3"]'), null);
      await sourcePage.evaluate(() => Object.defineProperty(navigator, "userActivation", { value: { isActive: false }, configurable: true }));
      await tapControl(sourcePage, 'button[title^="Download all page sources"]');
      await controls.waitText('button[title^="Download all page sources"]', "Save .zip");
      const zipEvent = sourcePage.waitForEvent("download");
      await tapControl(sourcePage, 'button[title^="Download all page sources"]');
      const archive = await readFile(await (await zipEvent).path());
      assert.equal(archive.readUInt32LE(0), 0x04034b50);
      assert.ok(archive.includes(Buffer.from("fixture startup")) && archive.includes(Buffer.from("_dom-snapshot.html")));
      await sourcePage.evaluate(() => { delete navigator.userActivation; });
      await controls.clickText("Snippets", "#mdt-src-subtabs button");
      await controls.click("#mdt-snippets-new-btn");
      await controls.edit(".mdt-snip-ta", "console.log('snippet action worked')");
      await controls.click(".mdt-snip-act.rename");
      await controls.edit(".snip-rename-inp", "Fixture Snippet");
      await controls.key(".snip-rename-inp", "Enter");
      await controls.waitText("#mdt-src-filetabs", "Fixture Snippet");
      await controls.click(".mdt-snip-run-btn");
      await controls.waitText("#mdt-logwrap", "snippet action worked");
      await controls.tab("sources");
      await controls.waitText("#mdt-snippets-nav", "Fixture Snippet");
      sourcePage.once("dialog", dialog => dialog.accept());
      await controls.click(".mdt-snip-act.del");
      await controls.waitText("#mdt-snippets-nav", "No snippets yet");
      await controls.clickText("Workspace", "#mdt-src-subtabs button");
      const pickerEvent = sourcePage.waitForEvent("filechooser");
      await tapControl(sourcePage, 'button[title="Add individual files to workspace"]');
      const picker = await pickerEvent;
      await picker.setFiles({ name: "fixture-edit.js", mimeType: "text/javascript", buffer: Buffer.from("const workspaceOriginal = 1;") });
      await controls.waitText("#mdt-src-nav", "fixture-edit.js");
      await controls.clickText("fixture-edit.js", "#mdt-src-nav .mdt-tree-label");
      await controls.pending('textarea[aria-label="Workspace file"]');
      assert.equal(await sourcePage.evaluate(() => glowPanel.querySelector(".mdt-snip-ta").value), "const workspaceOriginal = 1;");
      await controls.edit(".mdt-snip-ta", "const workspaceEdited = 2;");
      await controls.click('button[title="Find in file (Ctrl+F)"]');
      await controls.edit('input[placeholder="Find in file"]', "workspaceEdited");
      await controls.click('button[aria-label="Next match"]');
      await controls.waitText(".mdt-src-findinfo", "1/1");
      const savedEvent = sourcePage.waitForEvent("download");
      await controls.click('button[title="Download workspace file (Ctrl+S)"]');
      assert.equal(await readFile(await (await savedEvent).path(), "utf8"), "const workspaceEdited = 2;");
      await controls.clickText("📁 Files", "#mdt-src-mobile-bar button");
      await controls.waitText("#mdt-src-nav", "fixture-edit.js");
      sourcePage.once("dialog", dialog => dialog.accept());
      await controls.click('button[title="Remove this workspace"]');
      await controls.waitText("#mdt-src-nav", "No folders loaded");
      assert.deepEqual(sourceErrors, []);
    } finally { await sourcePage.close(); }
  });

  await scenario("Application Web Storage editing, cookie masking, IndexedDB records, cache and manifest", async () => {
    await u.tab("storage");
    await tapControl(page, "#mdt-app-mob-toggle");
    await u.pending("#mdt-app-nav.mobile-open");
    await u.waitText("#mdt-app-table-wrap", "fixture");
    assert.ok(!(await u.q("#mdt-app-table-wrap")).includes("private-storage"));
    await u.edit('#mdt-app-table-wrap input[placeholder="new key"]', "added");
    await u.edit('#mdt-app-table-wrap input[placeholder="value"]', "new value");
    await u.click('#mdt-app-table-wrap button[title="Add"]');
    assert.equal(await page.evaluate(() => localStorage.getItem("added")), "new value");
    await u.click('[data-section="cookies"]');
    await u.waitText("#mdt-app-table-wrap", "fixtureCookie");
    assert.ok(!(await u.q("#mdt-app-table-wrap")).includes("private-cookie"));
    await u.click('[data-section="indexeddb"]');
    await page.evaluate(() => idbReady);
    await u.waitText("#mdt-app-table-wrap", "Glow fixture");
    await u.clickText("records", "#mdt-app-table-wrap button");
    await u.waitText("#mdt-app-preview", "indexed sample");
    await u.click('[data-section="cache"]');
    await u.waitText("#mdt-app-table-wrap", "No caches found");
    await page.evaluate(() => caches.open("glow-audit-fixture").then(cache => cache.put("/cached", new Response("cache fixture"))));
    await u.click('#mdt-app-toolbar button[title="Refresh"]');
    await u.waitText("#mdt-app-table-wrap", "glow-audit-fixture");
    page.once("dialog", dialog => dialog.accept());
    await u.click("#mdt-app-toolbar button.danger");
    await u.waitText("#mdt-app-table-wrap", "No caches found");
    await u.click('[data-section="manifest"]');
    await u.waitText("#mdt-app-table-wrap", "Glow fixture manifest");
    assert.equal(await page.evaluate(() => glowPanel.querySelector("#mdt-app-toolbar button.danger").disabled), true);
    await u.click('[data-section="cookies"]');
    page.once("dialog", dialog => dialog.accept());
    await u.click("#mdt-app-toolbar button.danger");
    assert.equal(await page.evaluate(() => document.cookie.includes("fixtureCookie")), false);
    await u.click('[data-section="session"]');
    await page.evaluate(() => sessionStorage.setItem("site-fixture", "erase me"));
    await u.click('#mdt-app-toolbar button[title="Refresh"]');
    await u.waitText("#mdt-app-table-wrap", "site-fixture");
    page.once("dialog", dialog => dialog.accept());
    await u.click("#mdt-app-toolbar button.danger");
    assert.equal(await page.evaluate(() => sessionStorage.getItem("site-fixture")), null);
    assert.ok(await page.evaluate(() => sessionStorage.getItem("glow:activation")));
    const protectedKeys = ["glow:snippet:clear-fixture", "glow:launcher-position",
      "glow:landscape-workspace:presets", "glow:companion:changes:v1"];
    await page.evaluate(keys => {
      for (const key of keys) localStorage.setItem(key, "protected fixture");
      localStorage.setItem("clear-me", "site fixture");
      localStorage.setItem("clear-me-too", "site fixture");
    }, protectedKeys);
    await u.click('[data-section="local"]');
    assert.ok(!(await u.q("#mdt-app-table-wrap")).includes("protected fixture"));
    page.once("dialog", dialog => dialog.accept());
    await u.click("#mdt-app-toolbar button.danger");
    assert.deepEqual(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), protectedKeys),
      protectedKeys.map(() => "protected fixture"));
    assert.deepEqual(await page.evaluate(() => ["clear-me", "clear-me-too"].map(key => localStorage.getItem(key))), [null, null]);
  });

  await scenario("Performance live FPS, timing, Device and interactive Guide", async () => {
    await u.tab("perf");
    await u.waitText("#p-perf", "Navigation Timing");
    await page.waitForFunction(() => /^\d+ FPS/.test(glowPanel.querySelector(".mdt-fps-big")?.textContent));
    await u.tab("ua");
    await u.waitText("#p-ua", "Safari");
    await u.tab("guide");
    await u.waitText("#p-guide", "Welcome to Glow");
    assert.ok((await u.q("#p-guide")).includes("FDS–4.5.2"));
    const intro = await u.q("#p-guide");
    await u.clickText("Next →", "#p-guide button");
    assert.notEqual(await u.q("#p-guide"), intro);
    await u.clickText("← Back", "#p-guide button");
    await u.waitText("#p-guide", "Welcome to Glow");
  });

  await scenario("Conditional React, Vue, Angular, State actions/diffs, Pharos report and page plugins", async () => {
    await u.tab("react");
    await u.waitText("#p-plugin-react", "FixtureReact");
    await u.edit('#p-plugin-react input[placeholder="Search components"]', "absent fixture");
    assert.ok(!(await u.q("#p-plugin-react .rx-tree")).includes("FixtureReact"));
    await u.edit('#p-plugin-react input[placeholder="Search components"]', "");
    await u.clickText("FixtureReact", "#p-plugin-react .rx-name");
    await u.clickText("$r → console", "#p-plugin-react button");
    assert.equal(await page.evaluate(() => Boolean(window.$r)), true);
    await u.tab("vue");
    await u.waitText("#p-plugin-vue", "FixtureVue");
    await u.clickText("<FixtureVue>", "#p-plugin-vue .vx-name");
    await u.clickText("$vm → console", "#p-plugin-vue button");
    assert.equal(await page.evaluate(() => window.$vm === document.querySelector("#vue").__vue__), true);
    await u.tab("angular");
    await u.waitText("#p-plugin-angular", "fixture-child");
    await u.clickText("fixture-child", "#p-plugin-angular .ng-name");
    await u.clickText("Inspect DOM", "#p-plugin-angular button");
    await u.waitText(".mdt-drow2.sel", "fixture-child");
    await page.evaluate(() => { connectState(); store.send({ type: "fixture/increment" }, { counter: 1 }); });
    await u.tab("state");
    await u.waitText("#p-plugin-state", "fixture/increment");
    await u.clickText("Diff", "#p-plugin-state button");
    await u.waitText("#p-plugin-state", "counter");
    assert.equal(await page.evaluate(() => [...glowPanel.querySelectorAll("#p-plugin-state button")]
      .find(button => button.textContent.includes("Jump to this state")).disabled), true);
    await page.evaluate(() => {
      window.stateMessages = [];
      store.subscribe(message => stateMessages.push(message));
    });
    await u.waitText("#p-plugin-state", "Dispatch an action");
    await u.click(".st-row");
    await u.clickText("⏮ Jump to this state", "#p-plugin-state button");
    assert.equal(await page.evaluate(() => JSON.parse(stateMessages.at(-1).state).counter), 0);
    await u.clickText("Back to latest", "#p-plugin-state button");
    assert.equal(await page.evaluate(() => JSON.parse(stateMessages.at(-1).state).counter), 1);
    await u.edit('.st-dispatch input', '{"type":"fixture/dispatch"}');
    await u.clickText("Dispatch", "#p-plugin-state button");
    assert.equal(await page.evaluate(() => JSON.parse(stateMessages.at(-1).payload).type), "fixture/dispatch");
    const savedState = page.waitForEvent("download");
    await u.clickText("⬇ JSON", "#p-plugin-state button");
    assert.match(await readFile(await (await savedState).path(), "utf8"), /fixture\/increment/);
    await u.tab("pharos");
    await u.clickText("Analyze page", "#p-plugin-pharos button");
    await u.waitText("#p-plugin-pharos", "Accessibility");
    await u.waitText("#p-plugin-pharos", "JSON");
    const savedAudit = page.waitForEvent("download");
    await u.clickText("⬇ JSON", "#p-plugin-pharos button");
    const audit = JSON.parse(await readFile(await (await savedAudit).path(), "utf8"));
    assert.ok(audit.categories);
    await u.clickText("Settings", "#p-plugin-pharos button");
    await u.waitText("#p-plugin-pharos", "Back to the last report");
    await u.clickText("‹ Back to the last report", "#p-plugin-pharos button");
    await u.waitText("#p-plugin-pharos", "HTML report");
    await page.evaluate(() => MobiDevTools.registerPanel({ id: "fixture", title: "Fixture Plugin", render(node) {
      node.textContent = "Fixture plugin output";
    } }));
    await u.tab("page-fixture");
    await page.waitForFunction(() => document.querySelector("mobidevtools-plugin-layer")?.textContent.includes("Fixture plugin output"));
  });

  await scenario("Pharos reloads and resumes the selected audit categories", async () => {
    const { page: auditPage, errors: auditErrors } = await setup();
    const controls = ui(auditPage);
    try {
      await launch(auditPage);
      await controls.tab("pharos");
      const categories = "#p-plugin-pharos .ph-cats input";
      await auditPage.evaluate(categories => {
        for (const box of glowPanel.querySelectorAll(categories)) if (box.checked) box.click();
      }, categories);
      await controls.clickText("Reload & analyze", "#p-plugin-pharos button");
      await controls.waitText(".mdt-toast", "Select at least one category");
      await controls.click(categories);
      const navigation = auditPage.waitForEvent("framenavigated", { predicate: frame => frame === auditPage.mainFrame() });
      await controls.clickText("Reload & analyze", "#p-plugin-pharos button");
      await navigation;
      await controls.waitText("#p-plugin-pharos", "HTML report");
      assert.equal(await auditPage.evaluate(() => glowPanel.querySelectorAll("#p-plugin-pharos .ph-gauge").length), 1);
      assert.deepEqual(auditErrors, []);
    } finally { await auditPage.close(); }
  });

  await scenario("Native rejected Fetch, XHR option accessors, and page-owned wrappers", async () => {
    await u.tab("console");
    const diagnostics = await page.evaluate(async () => {
      let getterReads = 0;
      const target = new EventTarget();
      const listener = () => {};
      const options = { get capture() { getterReads++; return false; } };
      target.addEventListener("hello", listener, options);
      target.removeEventListener("hello", listener, options);
      let rejected = false;
      try { await fetch("/api/reject"); } catch (error) { rejected = error instanceof TypeError; }
      const previous = console.warn;
      const replacement = (...args) => previous(...args);
      console.warn = replacement;
      window.pageReplacement = replacement;
      return { getterReads, rejected };
    });
    assert.deepEqual(diagnostics, { getterReads: 2, rejected: true });
    await u.click("#mdt-closebtn");
    assert.equal(await page.evaluate(() => console.warn === window.pageReplacement), true);
    await launch(page);
  });

  if (engine === "chromium") await scenario("Touch-only Elements long press and drag threshold", async () => {
    await u.tab("elements");
    const search = '#p-elements input[placeholder="CSS selector or search…"]';
    await u.edit(search, "#target");
    await u.waitText(".mdt-drow2.sel", "target");
    await page.waitForFunction(() => {
      const row = glowPanel.querySelector(".mdt-drow2.sel");
      const box = row?.getBoundingClientRect();
      return box && glowPanel.elementFromPoint(box.x + 150, box.y + box.height / 2)?.closest(".mdt-drow2") === row;
    });
    const pos = await page.evaluate(() => {
      const box = glowPanel.querySelector(".mdt-drow2.sel").getBoundingClientRect();
      return { x: box.x + 150, y: box.y + box.height / 2 };
    });
    const client = await page.context().newCDPSession(page);
    const touch = (type, points = []) => client.send("Input.dispatchTouchEvent", { type, touchPoints: points });
    await touch("touchStart", [pos]);
    await page.waitForTimeout(620);
    await page.waitForFunction(() => [...glowPanel.querySelectorAll("span")].some(element => element.textContent === "Edit as HTML"));
    await touch("touchEnd");
    await page.keyboard.press("Escape");
    const start = await page.evaluate(() => {
      const handle = glowPanel.querySelector("#mdt-handle").getBoundingClientRect();
      return { x: handle.width / 2, y: handle.top + handle.height / 2 };
    });
    const before = await page.evaluate(() => glowPanel.querySelector("#mdt-root").offsetHeight);
    await touch("touchStart", [start]);
    await touch("touchMove", [{ x: start.x, y: start.y + 100 }]);
    await touch("touchEnd");
    await page.waitForFunction(height => glowPanel.querySelector("#mdt-root").offsetHeight < height - 50, before);
    await client.detach();
  });

  await scenario("Console burst keeps a bounded visible log while preserving paging", async () => {
    await u.tab("console");
    await page.evaluate(() => { for (let i = 0; i < 1800; i++) console.info("burst-line", i); });
    await u.waitText("#mdt-logwrap", "1799");
    const size = await page.evaluate(() => glowPanel.querySelector("#mdt-logwrap").childElementCount);
    assert.ok(size <= 801, "Rendered " + size + " rows");
    await u.click(".mdt-log-more");
    assert.ok(await page.evaluate(() => glowPanel.querySelector("#mdt-logwrap").childElementCount) > size);
  });

  await scenario("Strict CSP blocks evaluation without crashing and capture survives SPA navigation", async () => {
    const strict = await setup("https://glow.test/strict");
    const strictUI = ui(strict.page);
    await launch(strict.page);
    await strictUI.run("2 + 2");
    await strictUI.waitText("#mdt-logwrap", "Content Security Policy blocked");
    await strictUI.tab("guide");
    await strictUI.waitText(".glow-heritage", "FDS–4.5.2");
    await strict.page.waitForFunction(() => !glowPanel.querySelector(".glow-heritage img"));
    await strict.page.evaluate(() => history.pushState({}, "", "/strict?route=fixture"));
    assert.equal(new URL(strict.page.url()).searchParams.get("route"), "fixture");
    assert.deepEqual(strict.errors, []);
    await strict.page.close();
  });

  await scenario("No uncaught diagnostics exceptions in ordinary workflows", () => assert.deepEqual(errors, []));
} finally {
  await browser.close();
}
if (results.some(result => !result.ok)) process.exitCode = 1;
console.log(engine + ": " + results.filter(result => result.ok).length + "/" + results.length + " scenarios passed.");
